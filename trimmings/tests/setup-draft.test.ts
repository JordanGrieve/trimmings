import { test } from "node:test";
import assert from "node:assert/strict";
import { defaultConfig, type UpsellConfig } from "../app/lib/upsell-config.ts";
import {
  DRAFT_MAX_AGE_MS,
  assessDraft,
  checkBase,
  classifySaveFailure,
  clearDraft,
  draftKey,
  loadOrFallback,
  parseDraft,
  probeStore,
  readDraft,
  sameSettings,
  saveFailureMessage,
  serializeDraft,
  settingsFingerprint,
  titlesFor,
  writeDraft,
  type DraftStore,
} from "../app/lib/setup-draft.ts";

const NOW = Date.UTC(2026, 11, 2, 12);
const live = (): UpsellConfig => defaultConfig("offer1");
const edited = (): UpsellConfig => ({ ...live(), heading: "You might like" });

function memoryStore(): DraftStore & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
    removeItem: (k) => void data.delete(k),
  };
}

const throwing: DraftStore = {
  getItem: () => {
    throw new DOMException("blocked", "SecurityError");
  },
  setItem: () => {
    throw new DOMException("full", "QuotaExceededError");
  },
  removeItem: () => {
    throw new DOMException("blocked", "SecurityError");
  },
};

test("draftKey is per shop and per page", () => {
  assert.equal(
    draftKey("a.myshopify.com"),
    "trimmings:draft:setup:a.myshopify.com",
  );
  assert.notEqual(draftKey("a.myshopify.com"), draftKey("b.myshopify.com"));
  assert.notEqual(
    draftKey("a.myshopify.com", "setup"),
    draftKey("a.myshopify.com", "plans"),
  );
});

test("fingerprint ignores enabled, offerId, key order and trimmable whitespace", () => {
  const a = live();
  const reverse = <T extends object>(o: T) =>
    Object.fromEntries(Object.entries(o).reverse()) as T;
  assert.equal(settingsFingerprint(a), settingsFingerprint(reverse(a)));
  // A half-edited (invalid) config isn't normalised by validateConfig, so nested key
  // order has to be handled by the fingerprint itself.
  const half = { ...a, heading: "" };
  const halfReordered = {
    ...reverse(half),
    source: reverse(half.source),
    drawer: reverse(half.drawer),
  };
  assert.equal(settingsFingerprint(half), settingsFingerprint(halfReordered));
  assert.equal(
    settingsFingerprint(a),
    settingsFingerprint({ ...a, enabled: true, offerId: "other" }),
  );
  assert.equal(
    settingsFingerprint(a),
    settingsFingerprint({ ...a, heading: `  ${a.heading} ` }),
  );
  assert.notEqual(settingsFingerprint(a), settingsFingerprint(edited()));
  assert.match(settingsFingerprint(a), /^[0-9a-f]{14}$/);
});

test("sameSettings compares only what the merchant edits", () => {
  assert.ok(sameSettings(live(), { ...live(), enabled: true }));
  assert.ok(!sameSettings(live(), edited()));
  assert.ok(
    !sameSettings(live(), {
      ...live(),
      source: { ...live().source, productIds: ["gid://shopify/Product/1"] },
    }),
  );
});

test("checkBase: unchanged live config saves", () => {
  assert.equal(checkBase(settingsFingerprint(live()), live(), edited()), "ok");
});

test("checkBase: someone else's newer settings are a conflict", () => {
  const base = settingsFingerprint(live());
  const theirs = { ...live(), buttonText: "Grab it" };
  assert.equal(checkBase(base, theirs, edited()), "conflict");
});

test("checkBase: pause/resume (enabled) since loading is not a conflict", () => {
  const base = settingsFingerprint(live());
  assert.equal(checkBase(base, { ...live(), enabled: true }, edited()), "ok");
});

test("checkBase: retrying settings that are already live is not a conflict", () => {
  // First attempt wrote the metafield, then our database write failed (500).
  const base = settingsFingerprint(live());
  assert.equal(checkBase(base, edited(), edited()), "ok");
});

test("checkBase: pages from before the check (no base) still save", () => {
  assert.equal(
    checkBase(null, { ...live(), buttonText: "Grab it" }, edited()),
    "ok",
  );
});

test("serializeDraft → parseDraft round-trips", () => {
  const draft = {
    savedAt: NOW,
    base: "abc",
    config: edited(),
    titles: { "gid://shopify/Product/1": "Tote" },
  };
  assert.deepEqual(parseDraft(serializeDraft(draft)), { v: 1, ...draft });
});

test("parseDraft rejects junk and wrong shapes", () => {
  const good = JSON.parse(
    serializeDraft({ savedAt: NOW, base: "abc", config: edited(), titles: {} }),
  );
  assert.equal(parseDraft(null), null);
  assert.equal(parseDraft(""), null);
  assert.equal(parseDraft("{not json"), null);
  assert.equal(parseDraft("42"), null);
  assert.equal(parseDraft(JSON.stringify({ ...good, v: 2 })), null);
  assert.equal(
    parseDraft(JSON.stringify({ ...good, savedAt: "yesterday" })),
    null,
  );
  assert.equal(parseDraft(JSON.stringify({ ...good, base: 1 })), null);
  assert.equal(
    parseDraft(
      JSON.stringify({
        ...good,
        config: { ...good.config, style: "<script>" },
      }),
    ),
    null,
  );
  assert.equal(
    parseDraft(
      JSON.stringify({
        ...good,
        config: {
          ...good.config,
          source: { ...good.config.source, productIds: [1] },
        },
      }),
    ),
    null,
  );
  assert.equal(
    parseDraft(
      JSON.stringify({ ...good, config: { ...good.config, drawer: null } }),
    ),
    null,
  );
});

test("parseDraft keeps a half-edited form (empty heading) and drops bad titles", () => {
  const raw = JSON.stringify({
    v: 1,
    savedAt: NOW,
    base: "abc",
    config: { ...live(), heading: "" },
    titles: { a: "Tote", b: 5 },
  });
  const d = parseDraft(raw);
  assert.equal(d?.config.heading, "");
  assert.deepEqual(d?.titles, { a: "Tote" });
});

test("assessDraft: no draft", () => {
  assert.deepEqual(assessDraft(null, live(), NOW), { kind: "none" });
});

test("assessDraft: edits on the current live config are offered, not stale", () => {
  const draft = {
    v: 1 as const,
    savedAt: NOW - 60_000,
    base: settingsFingerprint(live()),
    config: edited(),
    titles: {},
  };
  assert.deepEqual(assessDraft(draft, live(), NOW), {
    kind: "offer",
    draft,
    stale: false,
  });
});

test("assessDraft: live config changed elsewhere since the edits started → stale", () => {
  const draft = {
    v: 1 as const,
    savedAt: NOW - 60_000,
    base: settingsFingerprint(live()),
    config: edited(),
    titles: {},
  };
  const theirs = { ...live(), style: "grid" as const, maxItems: 6 };
  assert.deepEqual(assessDraft(draft, theirs, NOW), {
    kind: "offer",
    draft,
    stale: true,
  });
});

test("assessDraft: a draft that matches what's live (it was saved) is discarded", () => {
  const draft = {
    v: 1 as const,
    savedAt: NOW,
    base: settingsFingerprint(live()),
    config: edited(),
    titles: {},
  };
  assert.deepEqual(assessDraft(draft, { ...edited(), enabled: true }, NOW), {
    kind: "discard",
  });
});

test("assessDraft: drafts older than 7 days are discarded", () => {
  const base = settingsFingerprint(live());
  const old = {
    v: 1 as const,
    savedAt: NOW - DRAFT_MAX_AGE_MS - 1,
    base,
    config: edited(),
    titles: {},
  };
  const edge = { ...old, savedAt: NOW - DRAFT_MAX_AGE_MS };
  assert.deepEqual(assessDraft(old, live(), NOW), { kind: "discard" });
  assert.equal(assessDraft(edge, live(), NOW).kind, "offer");
});

test("titlesFor keeps only the picked ids", () => {
  const c = {
    ...live(),
    source: {
      mode: "products" as const,
      collectionId: "gid://shopify/Collection/9",
      productIds: ["gid://shopify/Product/1"],
    },
  };
  const t = {
    "gid://shopify/Product/1": "Tote",
    "gid://shopify/Product/2": "Old",
    "gid://shopify/Collection/9": "Bags",
  };
  assert.deepEqual(titlesFor(c, t), {
    "gid://shopify/Collection/9": "Bags",
    "gid://shopify/Product/1": "Tote",
  });
});

test("storage: write, read and clear through a working store", () => {
  const store = memoryStore();
  const key = draftKey("a.myshopify.com");
  assert.equal(
    probeStore(() => store),
    store,
  );
  assert.equal(store.data.size, 0); // probe cleans up after itself
  assert.ok(
    writeDraft(store, key, {
      savedAt: NOW,
      base: "abc",
      config: edited(),
      titles: {},
    }),
  );
  assert.equal(readDraft(store, key)?.config.heading, "You might like");
  clearDraft(store, key);
  assert.equal(readDraft(store, key), null);
});

test("storage: blocked, missing or full storage never throws", () => {
  assert.equal(
    probeStore(() => throwing),
    null,
  );
  assert.equal(
    probeStore(() => null),
    null,
  );
  assert.equal(
    probeStore(() => {
      throw new DOMException("denied", "SecurityError"); // window.localStorage getter in Safari
    }),
    null,
  );
  const key = draftKey("a.myshopify.com");
  assert.equal(
    writeDraft(throwing, key, {
      savedAt: NOW,
      base: "abc",
      config: edited(),
      titles: {},
    }),
    false,
  );
  assert.equal(readDraft(throwing, key), null);
  assert.doesNotThrow(() => clearDraft(throwing, key));
  assert.equal(
    writeDraft(null, key, {
      savedAt: NOW,
      base: "abc",
      config: edited(),
      titles: {},
    }),
    false,
  );
  assert.equal(readDraft(null, key), null);
});

test("classifySaveFailure", () => {
  assert.equal(classifySaveFailure({ online: false }), "offline");
  assert.equal(classifySaveFailure({ online: false, status: 503 }), "offline");
  assert.equal(classifySaveFailure({ online: true }), "network");
  assert.equal(classifySaveFailure({ online: true, status: 401 }), "session");
  assert.equal(classifySaveFailure({ online: true, status: 403 }), "session");
  assert.equal(classifySaveFailure({ online: true, status: 500 }), "server");
  assert.equal(classifySaveFailure({ online: true, status: 502 }), "server");
});

test("saveFailureMessage only promises 'kept on this device' when it is", () => {
  assert.match(
    saveFailureMessage("offline", true),
    /kept on this device.*back online/,
  );
  assert.doesNotMatch(
    saveFailureMessage("offline", false),
    /kept on this device/,
  );
  assert.match(saveFailureMessage("offline", false), /keep it open/);
  assert.doesNotMatch(saveFailureMessage("session", false), /restore/);
  for (const kind of ["offline", "network", "server", "session"] as const) {
    assert.match(
      saveFailureMessage(kind, true),
      /^Couldn't save|^Couldn't reach/,
    );
  }
});

// ── Preview load ────────────────────────────────────────────────────────────

const UNAVAILABLE = { products: [] as string[], failed: true };

test("a preview that loads is passed through", async () => {
  const ok = { products: ["Canvas tote"], failed: false };
  assert.deepEqual(await loadOrFallback(async () => ok, UNAVAILABLE), ok);
});

test("a preview request that fails becomes the fallback, not the error page", async () => {
  // Connection dropped while the browser thought it was online: fetch rejects.
  assert.equal(
    await loadOrFallback(
      () => Promise.reject(new TypeError("Failed to fetch")),
      UNAVAILABLE,
    ),
    UNAVAILABLE,
  );
  // Railway down or mid-deploy, or an error the loader didn't catch.
  assert.equal(
    await loadOrFallback(
      () => Promise.reject(new Error("Unexpected Server Error")),
      UNAVAILABLE,
    ),
    UNAVAILABLE,
  );
  assert.equal(
    await loadOrFallback(
      () =>
        Promise.reject({
          status: 502,
          statusText: "Bad Gateway",
          internal: false,
          data: "",
        }),
      UNAVAILABLE,
    ),
    UNAVAILABLE,
  );
});

test("redirects and Shopify's auth responses still reach React Router", async () => {
  const redirect = new Response(null, {
    status: 302,
    headers: { Location: "/auth/login" },
  });
  await assert.rejects(
    loadOrFallback(() => Promise.reject(redirect), UNAVAILABLE),
    (e) => e === redirect,
  );
});
