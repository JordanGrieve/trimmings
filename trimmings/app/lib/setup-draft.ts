// Unsaved Setup edits kept in the merchant's browser, so a dropped connection, a
// server error or a closed tab doesn't lose them, plus the "has the live config
// changed since you loaded it?" check the save action uses (client and server).
//
// Only the upsell settings and the picked products' titles are stored: never
// tokens, session data or anything about customers. Shopify's rule is no browser
// storage for auth; a draft of form fields is fine.

import { validateConfig, type UpsellConfig } from "./upsell-config.ts";

/** Drafts older than this are dropped without asking. */
export const DRAFT_MAX_AGE_MS = 7 * 24 * 3600 * 1000;

export interface SetupDraft {
  v: 1;
  /** When the draft was last written (ms since epoch). */
  savedAt: number;
  /** settingsFingerprint() of the live config the edits started from. */
  base: string;
  config: UpsellConfig;
  /** Titles for the picked collection/products, so a restored form can name them. */
  titles: Record<string, string>;
}

/** The subset of Storage we use, so tests can pass a fake. */
export type DraftStore = Pick<Storage, "getItem" | "setItem" | "removeItem">;

/** One draft per shop per page. The shop domain comes from the verified session. */
export function draftKey(shop: string, page = "setup"): string {
  return `trimmings:draft:${page}:${shop}`;
}

// The parts of the config the merchant edits. `enabled` is changed by Home's
// pause/resume and the Free plan limit, `offerId` is fixed at install: neither may
// make a draft look different or a save look like a conflict.
function settingsOf(config: UpsellConfig) {
  const c = validateConfig(config).config ?? config;
  return {
    source: c.source,
    style: c.style,
    heading: c.heading,
    buttonText: c.buttonText,
    buttonStyle: c.buttonStyle,
    showCompareAt: c.showCompareAt,
    maxItems: c.maxItems,
    drawer: c.drawer,
  };
}

// Sorted keys: the metafield's JSON comes back from Shopify in whatever order.
function stableJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableJson).join(",")}]`;
  if (value && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, v]) => v !== undefined)
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${stableJson(v)}`).join(",")}}`;
  }
  return JSON.stringify(value);
}

// cyrb53: a small, fast, non-cryptographic 53-bit hash that runs the same in the
// browser and Node. It only has to tell two configs apart, not resist an attacker.
function cyrb53(str: string): string {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 =
    Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^
    Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 =
    Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^
    Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0))
    .toString(16)
    .padStart(14, "0");
}

/** Identifies a config's merchant-edited settings (ignores `enabled` and `offerId`). */
export function settingsFingerprint(config: UpsellConfig): string {
  return cyrb53(stableJson(settingsOf(config)));
}

export function sameSettings(a: UpsellConfig, b: UpsellConfig): boolean {
  return stableJson(settingsOf(a)) === stableJson(settingsOf(b));
}

/**
 * Server side of optimistic concurrency. `base` is the fingerprint of the config
 * the merchant's page loaded. A conflict means someone else saved different
 * settings since then. Saving settings that are already live is never a conflict
 * (e.g. a retry after the metafield write worked but our database write failed).
 * No `base` (a page loaded before this check shipped) is allowed through.
 */
export function checkBase(
  base: string | null,
  live: UpsellConfig,
  incoming: UpsellConfig,
): "ok" | "conflict" {
  if (base === null) return "ok";
  if (settingsFingerprint(live) === base) return "ok";
  return sameSettings(live, incoming) ? "ok" : "conflict";
}

const isStr = (v: unknown): v is string => typeof v === "string";
const oneOf = <T extends string>(v: unknown, allowed: readonly T[]): v is T =>
  isStr(v) && (allowed as readonly string[]).includes(v);

/**
 * Structural check for a config read back from browser storage (untrusted: another
 * app version, an extension or the merchant may have changed it). It may be
 * half-edited, so this checks types, not the rules validateConfig enforces on save.
 */
function isConfigShape(v: unknown): v is UpsellConfig {
  if (!v || typeof v !== "object") return false;
  const c = v as Record<string, unknown>;
  const source = c.source as Record<string, unknown> | null;
  const drawer = c.drawer as Record<string, unknown> | null;
  return (
    c.v === 1 &&
    typeof c.enabled === "boolean" &&
    isStr(c.offerId) &&
    !!source &&
    typeof source === "object" &&
    oneOf(source.mode, ["bestsellers", "collection", "products"] as const) &&
    (source.collectionId === null || isStr(source.collectionId)) &&
    Array.isArray(source.productIds) &&
    source.productIds.every(isStr) &&
    oneOf(c.style, ["row", "carousel", "grid"] as const) &&
    isStr(c.heading) &&
    isStr(c.buttonText) &&
    oneOf(c.buttonStyle, ["outline", "filled"] as const) &&
    typeof c.showCompareAt === "boolean" &&
    typeof c.maxItems === "number" &&
    Number.isFinite(c.maxItems) &&
    !!drawer &&
    typeof drawer === "object" &&
    oneOf(drawer.mode, ["auto", "selector", "off"] as const) &&
    isStr(drawer.selector)
  );
}

export function serializeDraft(draft: Omit<SetupDraft, "v">): string {
  return JSON.stringify({ v: 1, ...draft });
}

/** Parse a stored draft. Anything malformed is treated as no draft. */
export function parseDraft(raw: string | null): SetupDraft | null {
  if (!raw) return null;
  let d: unknown;
  try {
    d = JSON.parse(raw);
  } catch {
    return null; // corrupt or foreign value: same as no draft
  }
  if (!d || typeof d !== "object") return null;
  const o = d as Record<string, unknown>;
  if (
    o.v !== 1 ||
    typeof o.savedAt !== "number" ||
    !isStr(o.base) ||
    !isConfigShape(o.config)
  ) {
    return null;
  }
  const titles: Record<string, string> = {};
  if (o.titles && typeof o.titles === "object") {
    for (const [k, t] of Object.entries(o.titles as Record<string, unknown>)) {
      if (isStr(t)) titles[k] = t.slice(0, 255);
    }
  }
  return { v: 1, savedAt: o.savedAt, base: o.base, config: o.config, titles };
}

export type DraftAssessment =
  | { kind: "none" }
  /** Expired, or the same as what's live: delete it without asking. */
  | { kind: "discard" }
  /** Offer to restore. `stale`: the live settings changed after the edits started. */
  | { kind: "offer"; draft: SetupDraft; stale: boolean };

export function assessDraft(
  draft: SetupDraft | null,
  live: UpsellConfig,
  now: number,
): DraftAssessment {
  if (!draft) return { kind: "none" };
  // A clock that went backwards still counts as fresh rather than losing work.
  if (now - draft.savedAt > DRAFT_MAX_AGE_MS) return { kind: "discard" };
  if (sameSettings(draft.config, live)) return { kind: "discard" };
  return {
    kind: "offer",
    draft,
    stale: draft.base !== settingsFingerprint(live),
  };
}

/** Titles worth keeping with a draft: only the ones the config refers to. */
export function titlesFor(
  config: UpsellConfig,
  titles: Record<string, string>,
): Record<string, string> {
  const ids = [
    ...(config.source.collectionId ? [config.source.collectionId] : []),
    ...config.source.productIds,
  ];
  return Object.fromEntries(
    ids.filter((id) => id in titles).map((id) => [id, titles[id]]),
  );
}

// ── Storage ─────────────────────────────────────────────────────────────────
// Browser storage can be missing or throw: Safari and Firefox partition or block
// it in third-party iframes (the admin embeds us in one), private modes can have
// zero quota, and a full quota throws on write. None of that may break the page,
// so these return a result instead of throwing, and failures aren't reported to
// Sentry: they are the browser's settings, not our bugs.

/** A usable store, or null if storage is blocked. `get` may itself throw. */
export function probeStore(
  get: () => DraftStore | null | undefined,
): DraftStore | null {
  try {
    const store = get();
    if (!store) return null;
    const k = "trimmings:probe";
    store.setItem(k, "1");
    store.removeItem(k);
    return store;
  } catch {
    return null; // blocked or zero quota: drafts are off, the page works as before
  }
}

export function readDraft(
  store: DraftStore | null,
  key: string,
): SetupDraft | null {
  if (!store) return null;
  try {
    return parseDraft(store.getItem(key));
  } catch {
    return null; // storage revoked since the probe: same as no draft
  }
}

/** True if the draft is now stored. */
export function writeDraft(
  store: DraftStore | null,
  key: string,
  draft: Omit<SetupDraft, "v">,
): boolean {
  if (!store) return false;
  try {
    store.setItem(key, serializeDraft(draft));
    return true;
  } catch {
    return false; // quota or revoked: the caller stops promising "kept on this device"
  }
}

export function clearDraft(store: DraftStore | null, key: string): void {
  if (!store) return;
  try {
    store.removeItem(key);
  } catch {
    // Revoked storage: nothing we can delete, and a leftover draft is discarded on
    // the next load once it matches the live settings or expires.
  }
}

// ── Save failures ───────────────────────────────────────────────────────────

export type SaveFailureKind = "offline" | "network" | "server" | "session";

/**
 * Why a save didn't reach a verdict. `status` is the HTTP status if a response came
 * back; none means the request itself failed (offline, DNS, connection refused).
 */
export function classifySaveFailure(opts: {
  online: boolean;
  status?: number;
}): SaveFailureKind {
  if (!opts.online) return "offline";
  if (opts.status === undefined) return "network";
  if (opts.status === 401 || opts.status === 403) return "session";
  return "server";
}

/** What to tell the merchant. `kept`: the draft really is in browser storage. */
export function saveFailureMessage(
  kind: SaveFailureKind,
  kept: boolean,
): string {
  const where = kept
    ? "Your changes are kept on this device."
    : "Your changes are still on this page, so keep it open.";
  switch (kind) {
    case "offline":
      return `Couldn't save because you're offline. ${where} We'll try again when you're back online.`;
    case "network":
      return `Couldn't reach Trimmings to save. ${where} Check your connection, then try again.`;
    case "session":
      return kept
        ? `Couldn't save because your Shopify session ended. ${where} Reload the page, then restore and save them.`
        : "Couldn't save because your Shopify session ended. Reload the page and make your changes again.";
    case "server":
      return `Couldn't save because of a problem on our side. ${where} Try again in a minute.`;
  }
}

// ── Preview ─────────────────────────────────────────────────────────────────

/**
 * Runs a load from the browser and turns any failure into `fallback`, so the
 * caller shows a message instead of the error boundary, which would replace the
 * whole Setup form. Responses (redirects, Shopify's auth) are rethrown for React
 * Router. Nothing is reported here: server errors were already reported by the
 * server, and a request that never got an answer is the merchant's connection.
 */
export async function loadOrFallback<T>(
  load: () => Promise<T>,
  fallback: T,
): Promise<T> {
  try {
    return await load();
  } catch (e) {
    if (e instanceof Response) throw e;
    return fallback;
  }
}
