// Accessibility floor for the storefront card: loads the real storefront/trimmings.js
// and .css into a fake modal cart drawer in headless Chrome, runs axe-core (WCAG 2.2
// A/AA + best practice) on the card, checks it doesn't overflow at 320 px, and checks
// an add is announced from inside the drawer's dialog.
//
// No extra dependencies: Chrome is driven over the DevTools protocol with Node's own
// WebSocket. Set CHROME=/path/to/chrome if it isn't found. In CI (CI=true) a missing
// Chrome fails the test; locally it is skipped with a message. axe is the floor, not
// proof: real themes, keyboard and screen readers still need checking
// (.claude/skills/verify-storefront-card).
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = join(import.meta.dirname, "..");
const read = (p: string) => readFileSync(join(ROOT, p), "utf8");

function findChrome(): string | undefined {
  const candidates = [
    process.env.CHROME,
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
  ];
  return candidates.find((p): p is string => !!p && existsSync(p));
}

interface Product {
  id: number;
  title: string;
  url: string;
  available: boolean;
  image: string;
  imageAlt: string;
  options: string[];
  variants: {
    id: number;
    title: string;
    available: boolean;
    price: string;
    compareAt: string | null;
  }[];
}

const product = (
  id: number,
  title: string,
  sizes: string[],
  compareAt: string | null,
): Product => ({
  id,
  title,
  url: `/products/${id}`,
  available: true,
  image: "data:image/gif;base64,R0lGODlhAQABAAAAACw=",
  imageAlt: title,
  options: sizes.length > 1 ? ["Size"] : ["Title"],
  variants: (sizes.length ? sizes : ["Default"]).map((t, i) => ({
    id: id * 10 + i,
    title: t,
    available: true,
    price: "£24.00",
    compareAt,
  })),
});

/** What the fake theme does after an add, in ms after it (see the redraw tests). */
interface Theme {
  /** Like Horizon: remove the card from the drawer, which drops keyboard focus. */
  redrawAt: number[];
  /** Move focus to the theme's own Check out button. */
  focusAt?: number;
  /** The add fails (Shopify returns userErrors). */
  fail?: boolean;
  /** A theme without Shopify.actions, just back from the card's reload after an add. */
  afterReload?: boolean;
  /** The shopper presses Enter again on the busy Add button at this time. */
  enterAgainAt?: number;
  /** How long Shopify.actions.updateCart takes to answer (ms). */
  addTakes?: number;
}

function page(
  style: string,
  buttonStyle: string,
  dark: boolean,
  theme: Theme = { redrawAt: [] },
): string {
  const data = {
    config: {
      enabled: true,
      style,
      buttonStyle,
      heading: "You may also like",
      buttonText: "Add",
      showCompareAt: true,
      maxItems: 3,
      drawer: { mode: "auto" },
    },
    template: "index",
    money: "£1,234.56",
    products: [
      product(1, "Canvas tote", [], "£28.00"),
      product(2, "Leather belt", ["S", "M", "L"], null),
      product(
        3,
        "Silk scarf with a very long product name that wraps",
        [],
        null,
      ),
    ],
  };
  const [fg, bg] = dark ? ["#f2f2f2", "#121212"] : ["#1d1d1b", "#ffffff"];
  const script = (s: string) => s.replace(/<\/script/gi, "<\\/script");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>card</title>
<style>body{margin:0;font:16px system-ui;color:${fg};background:${bg}}${read("storefront/trimmings.css")}</style></head><body>
<main><h1>Shop</h1></main>
<cart-drawer><div role="dialog" aria-modal="true" aria-labelledby="dh"><h2 id="dh">Your cart</h2><div class="drawer__footer"><button type="button">Check out</button></div></div></cart-drawer>
<script type="application/json" id="trimmings-data">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>
${theme.afterReload ? `<script>sessionStorage.setItem("trimmings:after-add",JSON.stringify({msg:"Canvas tote added to your cart.",focus:null}))</script>` : ""}
<script>window.Shopify=${theme.afterReload ? "{}" : `{actions:{updateCart:function(){${JSON.stringify(theme.redrawAt)}.forEach(function(ms){setTimeout(function(){var s=document.querySelector('[data-trimmings]');if(s)s.remove();window.__redrawAt=performance.now()},ms)});${theme.focusAt ? `setTimeout(function(){document.querySelector('.drawer__footer button').focus()},${theme.focusAt});` : ""}return new Promise(function(r){setTimeout(function(){r(${theme.fail ? "{userErrors:[{message:'Sold out'}]}" : "{}"})},${theme.addTakes ?? 0})})}}}`};window.fetch=function(){return Promise.resolve({ok:true,json:function(){return Promise.resolve({items:[]})}})};</script>
<script>${script(read("storefront/trimmings.js"))}</script>
<script>${script(read("node_modules/axe-core/axe.min.js"))}</script></body></html>`;
}

const chromePath = findChrome();
const STEP_TIMEOUT_MS = 15_000;

/** A DevTools protocol reply. Exceptions thrown by page code come back in exceptionDetails. */
interface CdpReply {
  result?: {
    result?: { value?: unknown };
    exceptionDetails?: { text?: string; exception?: { description?: string } };
  };
  error?: { message?: string };
}

let chrome: ChildProcess | undefined;
let ws: WebSocket | undefined;
let dir = "";
let nextId = 0;
const pending = new Map<
  number,
  { resolve: (m: CdpReply) => void; reject: (e: Error) => void }
>();

function withTimeout<T>(p: Promise<T>, what: string): Promise<T> {
  let timer: NodeJS.Timeout | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(
      () => reject(new Error(`timed out: ${what}`)),
      STEP_TIMEOUT_MS,
    );
  });
  return Promise.race([p, timeout]).finally(() => clearTimeout(timer));
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function send(method: string, params: object = {}): Promise<CdpReply> {
  const socket = ws;
  if (!socket || socket.readyState !== WebSocket.OPEN)
    return Promise.reject(new Error("Chrome connection is closed"));
  const id = ++nextId;
  const reply = new Promise<CdpReply>((resolve, reject) =>
    pending.set(id, { resolve, reject }),
  );
  socket.send(JSON.stringify({ id, method, params }));
  return withTimeout(reply, method).finally(() => pending.delete(id));
}

async function evaluate<T>(expression: string): Promise<T> {
  const m = await send("Runtime.evaluate", {
    expression,
    awaitPromise: true,
    returnByValue: true,
  });
  if (m.error) throw new Error(`Runtime.evaluate: ${m.error.message}`);
  const ex = m.result?.exceptionDetails;
  if (ex)
    throw new Error(`page threw: ${ex.exception?.description ?? ex.text}`);
  return m.result?.result?.value as T;
}

/** Polls `expr` in the page until truthy (or ~6 s), returning its last value. */
const waitFor = <T>(expr: string) =>
  evaluate<T>(
    `new Promise(r=>{let n=0;(function t(){const v=(${expr});if(v||n++>60)r(v);else setTimeout(t,100)})()})`,
  );

/** Chrome writes its port to DevToolsActivePort once its DevTools server is listening. */
async function devToolsPort(): Promise<string> {
  const file = join(dir, "DevToolsActivePort");
  for (let i = 0; i < 150; i++) {
    const port = existsSync(file)
      ? readFileSync(file, "utf8").split(/\r?\n/)[0].trim()
      : "";
    if (/^\d+$/.test(port)) return port;
    await sleep(100);
  }
  throw new Error("Chrome did not start its DevTools server within 15 s");
}

async function pageSocketUrl(port: string): Promise<string> {
  for (let i = 0; i < 50; i++) {
    const targets = (await (
      await fetch(`http://127.0.0.1:${port}/json/list`)
    ).json()) as { type: string; webSocketDebuggerUrl?: string }[];
    const url = targets.find((t) => t.type === "page")?.webSocketDebuggerUrl;
    if (url) return url;
    await sleep(100);
  }
  throw new Error("Chrome has no page target");
}

before(async () => {
  if (!chromePath) return;
  dir = mkdtempSync(join(tmpdir(), "trimmings-axe-"));
  const args = [
    "--headless=new",
    "--disable-gpu",
    "--no-first-run",
    "--remote-debugging-port=0",
    `--user-data-dir=${dir}`,
    "about:blank",
  ];
  // GitHub's Ubuntu runners restrict Chrome's sandbox; the page is our own local file.
  if (process.env.CI) args.unshift("--no-sandbox");
  const proc = spawn(chromePath, args, { stdio: "ignore" });
  chrome = proc;
  const exited = new Promise<never>((_, reject) => {
    proc.once("error", (e) =>
      reject(new Error(`could not start Chrome (${chromePath}): ${e.message}`)),
    );
    proc.once("exit", (code) =>
      reject(new Error(`Chrome exited early (code ${code})`)),
    );
  });
  exited.catch(() => undefined); // only matters while we wait below
  const url = await Promise.race([devToolsPort().then(pageSocketUrl), exited]);

  const socket = new WebSocket(url);
  ws = socket;
  await withTimeout(
    new Promise<void>((resolve, reject) => {
      socket.addEventListener("open", () => resolve(), { once: true });
      socket.addEventListener(
        "error",
        () => reject(new Error("could not connect to Chrome")),
        { once: true },
      );
    }),
    "connect to Chrome",
  );
  socket.addEventListener("message", (e) => {
    const m = JSON.parse(String(e.data)) as CdpReply & { id?: number };
    if (m.id !== undefined) pending.get(m.id)?.resolve(m);
  });
  socket.addEventListener("close", () => {
    for (const p of pending.values())
      p.reject(new Error("Chrome connection closed"));
  });
});

after(async () => {
  ws?.close();
  const proc = chrome;
  if (proc && proc.exitCode === null && proc.signalCode === null) {
    const gone = new Promise((r) => proc.once("exit", r));
    proc.kill();
    await Promise.race([gone, sleep(3000)]);
  }
  // Chrome's helper processes can still be writing its profile for a moment after the
  // main process exits (ENOTEMPTY on Linux, EBUSY on Windows). Retry, then give up
  // quietly: a leftover temp folder must never fail the test run.
  if (dir) {
    try {
      rmSync(dir, {
        recursive: true,
        force: true,
        maxRetries: 10,
        retryDelay: 200,
      });
    } catch (e) {
      console.warn(
        `[a11y test] couldn't remove ${dir}: ${(e as Error).message}`,
      );
    }
  }
});

const CASES = [
  { style: "row", buttonStyle: "outline", dark: false, width: 400 },
  { style: "row", buttonStyle: "filled", dark: true, width: 400 },
  { style: "carousel", buttonStyle: "filled", dark: false, width: 400 },
  { style: "grid", buttonStyle: "outline", dark: true, width: 400 },
  { style: "row", buttonStyle: "filled", dark: false, width: 320 },
];

for (const c of CASES) {
  const name = `card ${c.style}/${c.buttonStyle}/${c.dark ? "dark" : "light"} at ${c.width}px`;
  test(name, { timeout: 60_000 }, async (t) => {
    if (!chromePath) {
      assert.ok(
        !process.env.CI,
        "Chrome not found in CI: set CHROME to a Chrome/Chromium binary",
      );
      t.skip(
        "Chrome not found: set CHROME=/path/to/chrome to run the accessibility check",
      );
      return;
    }
    const file = join(
      dir,
      `${c.style}-${c.buttonStyle}-${c.dark}-${c.width}.html`,
    );
    writeFileSync(file, page(c.style, c.buttonStyle, c.dark));
    await send("Emulation.setDeviceMetricsOverride", {
      width: c.width,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false,
    });
    const href = pathToFileURL(file).href;
    const nav = await send("Page.navigate", { url: href });
    assert.ok(!nav.error, `navigate: ${nav.error?.message}`);

    assert.ok(
      await waitFor<boolean>(
        // The URL check makes sure we're not still looking at the previous case's page.
        `location.href === ${JSON.stringify(href)} && !!document.querySelector('[data-trimmings] .trimmings__add')`,
      ),
      "card rendered",
    );

    const violations = await evaluate<
      { id: string; help: string; targets: string[] }[]
    >(`
      axe.run({ include: [["[data-trimmings]"]] }, { runOnly: { type: "tag", values: ["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa","best-practice"] } })
        .then(r => r.violations.map(v => ({ id: v.id, help: v.help, targets: v.nodes.map(n => String(n.target)) })))`);
    assert.deepEqual(violations, [], "axe violations");

    // WCAG 1.4.10 reflow: no sideways scrolling at 320 px (the carousel scrolls by design).
    if (c.style !== "carousel") {
      const overflow = await evaluate<boolean>(
        "document.documentElement.scrollWidth > document.documentElement.clientWidth",
      );
      assert.equal(overflow, false, "page scrolls sideways");
    }

    // An add is announced from a live region inside the modal dialog: screen readers
    // ignore anything outside an aria-modal dialog.
    await evaluate(
      "document.querySelector('[data-trimmings] .trimmings__add').click()",
    );
    const said = await waitFor<string>(
      "(document.querySelector('[aria-modal=true] [aria-live=polite]')||{}).textContent||''",
    );
    assert.match(said, /Canvas tote added to your cart/);
  });
}

// Themes redraw the drawer after an add, and focus moves while they do. Screen readers
// drop pending speech on a focus change (NVDA on Horizon never said "added",
// 2026-12-03), so the announcement must come after the last redraw and focus move.
// A focus move after we've spoken (a late redraw, or the theme focusing its own
// button) must be followed by saying it again.
// `empties`: once spoken, the region is emptied, or NVDA re-reads the old message each
// time the shopper comes back into the drawer.
const THEMES: {
  name: string;
  theme: Theme;
  says: RegExp;
  empties?: boolean;
}[] = [
  {
    name: "redraws at 150 and 300 ms",
    theme: { redrawAt: [150, 300] },
    says: /Canvas tote added to your cart/,
    empties: true,
  },
  {
    name: "redraws late, at 1500 ms",
    theme: { redrawAt: [150, 1500] },
    says: /Canvas tote added to your cart/,
  },
  {
    name: "focuses its own button at 1500 ms",
    theme: { redrawAt: [150], focusAt: 1500 },
    says: /Canvas tote added to your cart/,
  },
  {
    name: "redraws after a second Enter on the busy Add",
    theme: { redrawAt: [150, 300], enterAgainAt: 50, addTakes: 100 },
    says: /Canvas tote added to your cart/,
  },
  {
    name: "redraws and the add fails",
    theme: { redrawAt: [150, 300], fail: true },
    says: /Canvas tote could not be added/,
  },
  {
    name: "redraws before the add fails",
    theme: { redrawAt: [150, 300], fail: true, addTakes: 400 },
    says: /Canvas tote could not be added/,
  },
];
for (const { name, theme, says, empties } of THEMES) {
  test(
    `announcement after the theme ${name}`,
    { timeout: 60_000 },
    async (t) => {
      if (!chromePath) {
        assert.ok(!process.env.CI, "Chrome not found in CI");
        t.skip("Chrome not found: set CHROME=/path/to/chrome");
        return;
      }
      const file = join(dir, `theme-${name.replace(/\W+/g, "-")}.html`);
      writeFileSync(file, page("row", "outline", false, theme));
      // A headless window never has focus, so focus events don't fire without this.
      await send("Emulation.setFocusEmulationEnabled", { enabled: true });
      t.after(() =>
        send("Emulation.setFocusEmulationEnabled", { enabled: false }),
      );
      const href = pathToFileURL(file).href;
      await send("Page.navigate", { url: href });
      assert.ok(
        await waitFor<boolean>(
          `location.href === ${JSON.stringify(href)} && !!document.querySelector('[data-trimmings] .trimmings__add')`,
        ),
        "card rendered",
      );
      // Record each time something is added to the region (what a screen reader speaks),
      // and every focus move.
      await evaluate(`(()=>{
      window.__said=[];window.__primed=0;window.__focusAt=0;
      document.addEventListener('focusin',()=>{window.__focusAt=performance.now()},true);
      new MutationObserver(ms=>{for(const m of ms)if(m.target.matches&&m.target.matches('[aria-modal=true] [aria-live=polite]')&&m.addedNodes.length){if([...m.addedNodes].some(n=>n.textContent))__said.push(performance.now());else if(!__primed)__primed=performance.now()}}).observe(document.body,{childList:true,subtree:true});
      const b=document.querySelector('[data-trimmings] .trimmings__add');b.focus();b.click();
      ${theme.enterAgainAt ? `setTimeout(()=>{b.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));b.click()},${theme.enterAgainAt});` : ""}
    })()`);
      await sleep(Math.max(...theme.redrawAt, theme.focusAt ?? 0) + 2500);
      const r = await evaluate<{
        said: number[];
        primed: number;
        focusAt: number;
        redrawAt: number;
        text: string;
        focused: string;
      }>(
        `({said:__said,primed:__primed,focusAt:__focusAt,redrawAt:window.__redrawAt||0,text:document.querySelector('[aria-modal=true] [aria-live=polite]').textContent,focused:document.activeElement.className})`,
      );
      assert.match(r.text, says);
      assert.ok(r.redrawAt > 0, "the theme redrew the drawer");
      assert.ok(r.focusAt > 0, "focus events fired");
      if (!theme.focusAt && !theme.fail)
        assert.match(r.focused, /trimmings__add/, "focus is back on the card");
      const lastSaid = Math.max(...r.said);
      assert.ok(
        lastSaid > r.redrawAt && lastSaid > r.focusAt,
        `last said at ${Math.round(lastSaid)} ms, but the theme redrew at ${Math.round(r.redrawAt)} ms and focus moved at ${Math.round(r.focusAt)} ms`,
      );
      assert.ok(r.said.length <= 2, `said ${r.said.length} times`);
      // NVDA in Dawn's drawer dropped the first update a region got after the drawer
      // opened, so the card touches the region silently on Add, before any message.
      assert.ok(
        r.primed > 0 && r.primed < Math.min(...r.said),
        `region primed at ${Math.round(r.primed)} ms, first message at ${Math.round(Math.min(...r.said))} ms`,
      );
      if (theme.fail) {
        // Shown in words too, under the product, in the card as the theme redrew it.
        const shown = await evaluate<string[]>(
          `[...document.querySelectorAll('.trimmings__error')].map(e=>e.closest('.trimmings__card').querySelector('.trimmings__title').textContent+': '+e.textContent)`,
        );
        assert.deepEqual(shown, ["Canvas tote: Couldn't add. Try again."]);
      }
      if (empties) {
        await sleep(8500 - (Math.max(...theme.redrawAt) + 2500));
        assert.equal(
          await evaluate<string>(
            `document.querySelector('[aria-modal=true] [aria-live=polite]').textContent`,
          ),
          "",
          "the region is emptied after the message was spoken",
        );
      }
    },
  );
}

test("a new add clears every card's error, after two adds failed at once", async (t) => {
  if (!chromePath) {
    assert.ok(!process.env.CI, "Chrome not found in CI");
    t.skip("Chrome not found: set CHROME=/path/to/chrome");
    return;
  }
  // Tall enough for more than one suggestion (drawerLimit in trimmings.js).
  await send("Emulation.setDeviceMetricsOverride", {
    width: 1280,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false,
  });
  const file = join(dir, "two-failures.html");
  writeFileSync(
    file,
    page("row", "outline", false, { redrawAt: [], fail: true, addTakes: 200 }),
  );
  const href = pathToFileURL(file).href;
  await send("Page.navigate", { url: href });
  assert.ok(
    await waitFor<boolean>(
      `location.href === ${JSON.stringify(href)} && document.querySelectorAll('[data-trimmings] .trimmings__add').length > 1`,
    ),
    "two cards rendered",
  );
  await evaluate(
    `document.querySelectorAll('[data-trimmings] .trimmings__add').forEach((b, i) => i < 2 && b.click())`,
  );
  assert.ok(
    await waitFor<boolean>(
      `document.querySelectorAll('.trimmings__error').length === 2`,
    ),
    "both failures shown",
  );
  const left = await evaluate<number>(
    `(document.querySelector('[data-trimmings] .trimmings__add').click(), document.querySelectorAll('.trimmings__error').length)`,
  );
  assert.equal(left, 0, "no error left from the earlier adds");
});

// Themes without Shopify.actions reload the page after an add, and the card says it
// worked on the new page. Screen readers don't speak a live region that arrives with
// its text already in it, so the region must be in the page first, empty.
test("after the reload path, the region exists before the message", async (t) => {
  if (!chromePath) {
    assert.ok(!process.env.CI, "Chrome not found in CI");
    t.skip("Chrome not found: set CHROME=/path/to/chrome");
    return;
  }
  const file = join(dir, "after-reload.html");
  writeFileSync(
    file,
    page("row", "outline", false, { redrawAt: [], afterReload: true }),
  );
  // Watch from the very start of the page, before the card runs.
  await send("Page.enable");
  const script = await send("Page.addScriptToEvaluateOnNewDocument", {
    source: `window.__ins=0;window.__said=0;new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes){if(n.nodeType!==1)continue;if(n.matches('body>[aria-live]')&&!window.__ins)window.__ins=performance.now();if(m.target.matches&&m.target.matches('body>[aria-live]')&&!window.__said)window.__said=performance.now()}}).observe(document,{childList:true,subtree:true})`,
  });
  t.after(() =>
    send("Page.removeScriptToEvaluateOnNewDocument", {
      identifier: (script.result as { identifier?: string } | undefined)
        ?.identifier,
    }),
  );
  const href = pathToFileURL(file).href;
  await send("Page.navigate", { url: href });
  const r = await waitFor<{ ins: number; said: number; text: string }>(
    `location.href === ${JSON.stringify(href)} && window.__said && {ins:__ins,said:__said,text:document.querySelector('body>[aria-live]').textContent}`,
  );
  assert.ok(r, "the message was said");
  assert.match(r.text, /Canvas tote added to your cart/);
  assert.ok(
    r.said - r.ins >= 100,
    `region added at ${Math.round(r.ins)} ms but filled at ${Math.round(r.said)} ms`,
  );
});

/** A page with the real card, a stubbed store and `before` run ahead of the card. */
async function openStore(name: string, before: string, scripts: string[]) {
  const file = join(dir, `${name}.html`);
  writeFileSync(
    file,
    page("row", "outline", false).replace(
      `<script>${read("storefront/trimmings.js").replace(/<\/script/gi, "<\\/script")}</script>`,
      () =>
        [before, ...scripts.map(read)]
          .map(
            (s) => `<script>${s.replace(/<\/script/gi, "<\\/script")}</script>`,
          )
          .join(""),
    ),
  );
  await send("Emulation.setDeviceMetricsOverride", {
    width: 1280,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false,
  });
  const href = pathToFileURL(file).href;
  await send("Page.navigate", { url: href });
  assert.ok(
    await waitFor<boolean>(
      `location.href === ${JSON.stringify(href)} && !!document.querySelector('[data-trimmings] .trimmings__add')`,
    ),
    "card rendered",
  );
}

// Shopify's default updateCart left Dawn's subtotal and count at the old cart
// (trimmings-test, 2026-12-30), so on Dawn the card must add with the theme's own
// sections and let the theme redraw.
test("on a Dawn-style theme the add redraws the drawer with the theme's own code", async (t) => {
  if (!chromePath) {
    assert.ok(!process.env.CI, "Chrome not found in CI");
    t.skip("Chrome not found: set CHROME=/path/to/chrome");
    return;
  }
  await send("Emulation.setFocusEmulationEnabled", { enabled: true });
  t.after(() => send("Emulation.setFocusEmulationEnabled", { enabled: false }));
  await openStore(
    "dawn-add",
    `window.__calls=[];
     Shopify.actions.updateCart=function(){__calls.push("updateCart");return Promise.resolve({})};
     Shopify.actions.updateCart.isDefault=function(){return true};
     var d=document.querySelector("cart-drawer");d.classList.add("active");
     d.firstElementChild.id="CartDrawer";d.firstElementChild.className="drawer__inner";
     Object.getPrototypeOf(d).open=function(){__calls.push("theme opened it again")};
     window.trapFocus=function(c){__calls.push("trap:"+c.id)};
     d.getSectionsToRender=function(){return [{id:"cart-drawer"},{id:"cart-icon-bubble"}]};
     d.renderContents=function(r){setTimeout(function(){d.open()});__calls.push("render:"+r.sections["cart-drawer"]);d.innerHTML=d.innerHTML.replace(/<section.*section>/s,"")};
     window.fetch=function(u,o){
       if(u.includes("add.js"))__calls.push(JSON.parse(o.body));
       return Promise.resolve({ok:true,json:function(){return Promise.resolve({items:[],sections:{"cart-drawer":"new"}})}})};`,
    ["storefront/trimmings.js"],
  );
  await evaluate(
    `(()=>{const b=document.querySelector('.trimmings__add');b.focus();b.click()})()`,
  );
  await sleep(1500);
  const r = await evaluate<{ calls: unknown[]; focus: string; said: string }>(
    `({calls:__calls,focus:document.activeElement.className,said:document.querySelector('[aria-modal=true] [aria-live=polite]').textContent})`,
  );
  const add = r.calls[0] as { items: unknown; sections: string[] };
  assert.deepEqual(add.sections, ["cart-drawer", "cart-icon-bubble"]);
  assert.deepEqual(add.items, [
    { id: 10, quantity: 1, properties: { _upsell: "1" } },
  ]);
  // The focus trap is set on the new buttons; an open drawer isn't opened again.
  assert.deepEqual(r.calls.slice(1), ["render:new", "trap:CartDrawer"]);
  assert.equal(
    await evaluate<boolean>(
      `Object.hasOwn(document.querySelector('cart-drawer'),'open')`,
    ),
    false,
    "the theme's own open() is back",
  );
  assert.match(r.focus, /trimmings__add/);
  assert.match(r.said, /Canvas tote added to your cart/);
});

test("matched products come first, best sellers fill in, and nothing shows twice", async (t) => {
  if (!chromePath) {
    assert.ok(!process.env.CI, "Chrome not found in CI");
    t.skip("Chrome not found: set CHROME=/path/to/chrome");
    return;
  }
  await openStore(
    "matched",
    `window.__asked=[];Shopify.currency={active:"GBP"};Shopify.locale="en-GB";
     function P(id,title,x){return Object.assign({id:id,title:title,url:"/p",available:true,featured_image:null,options:[{name:"Title"}],variants:[{id:id*10,title:"Default",available:true,price:62995,compare_at_price:70000}]},x)}
     window.fetch=function(u){
       var j={items:[{product_id:98,properties:{_upsell:"1"}},{product_id:99,properties:{}}]};
       if(/recommendations/.test(u)){__asked.push(u.match(/product_id=.*/)[0]);
         j={products:/related/.test(u)?[P(50,"Plan only",{requires_selling_plan:true}),P(51,"Wax"),P(1,"Canvas tote")]:[]}}
       return Promise.resolve({ok:true,json:function(){return Promise.resolve(j)}})};`,
    ["storefront/trimmings-match.js", "storefront/trimmings.js"],
  );
  const r = await evaluate<{
    asked: string[];
    titles: string[];
    price: string;
  }>(
    `({asked:__asked,titles:[...document.querySelectorAll('.trimmings__title')].map(n=>n.textContent),price:document.querySelector('.trimmings__price').textContent})`,
  );
  // The shopper's own product, not the one added from the card.
  assert.deepEqual(r.asked, [
    "product_id=99&intent=complementary",
    "product_id=99&intent=related",
  ]);
  assert.deepEqual(r.titles, ["Wax", "Canvas tote", "Leather belt"]);
  assert.match(r.price, /£700\.00.*£629\.95/);
});

test("the card still shows its usual products when recommendations fail", async (t) => {
  if (!chromePath) {
    assert.ok(!process.env.CI, "Chrome not found in CI");
    t.skip("Chrome not found: set CHROME=/path/to/chrome");
    return;
  }
  await openStore(
    "match-fails",
    `window.fetch=function(u){return /recommendations/.test(u)?Promise.reject(new Error("offline")):Promise.resolve({ok:true,json:function(){return Promise.resolve({items:[{product_id:99}]})}})};`,
    ["storefront/trimmings-match.js", "storefront/trimmings.js"],
  );
  assert.equal(
    await evaluate<string>(
      `document.querySelector('.trimmings__title').textContent`,
    ),
    "Canvas tote",
  );
});

// Shopify prints "Liquid error" for image_url on a product with no image. Inside our
// JSON that broke the parse and hid the whole card (2026-12-30).
test("the card's data never asks for the URL of a missing image", () => {
  const liquid = read(
    "extensions/trimmings-cart/snippets/trimmings-data.liquid",
  );
  const code = liquid.slice(liquid.indexOf("endcomment"));
  assert.equal(code.match(/image_url/g)?.length, 1);
  assert.match(
    code,
    /\{% if product\.featured_image %\}\{\{ product\.featured_image \| image_url: width: 240 \| json \}\}\{% else %\}null\{% endif %\}/,
  );
});

test("on a Dawn-style cart page the add reloads to the real totals, message carried", async (t) => {
  if (!chromePath) {
    assert.ok(!process.env.CI, "Chrome not found in CI");
    t.skip("Chrome not found: set CHROME=/path/to/chrome");
    return;
  }
  await openStore(
    "dawn-cart-page",
    `var j=document.getElementById("trimmings-data"),v=JSON.parse(j.textContent);v.template="cart";j.textContent=JSON.stringify(v);
     var c=document.createElement("cart-items");c.getSectionsToRender=function(){return []};document.querySelector("main").append(c);
     Shopify.actions.updateCart=function(){sessionStorage.setItem("used-updateCart","1");return Promise.resolve({})};
     Shopify.actions.updateCart.isDefault=function(){return true};
     sessionStorage.setItem("loads",+(sessionStorage.getItem("loads")||0)+1);`,
    ["storefront/trimmings.js"],
  );
  await evaluate(`document.querySelector('.trimmings__add').click()`);
  const said = await waitFor<string>(
    `sessionStorage.getItem("loads")==="2"&&(document.querySelector('.trimmings-status')||{}).textContent`,
  );
  assert.match(said, /Canvas tote added to your cart/);
  assert.equal(
    await evaluate<string | null>(`sessionStorage.getItem("used-updateCart")`),
    null,
  );
});

// Matched prices copy the format the shop uses for the rest of the card.
for (const [sample, price] of [
  ["£1,234.56", "£123,456.70"],
  ["1.234,56 €", "123.456,70 €"],
  ["¥1,235", "¥123,457"],
  ["1'234.56 CHF", "123'456.70 CHF"],
  ["$1234.56", "$123456.70"],
]) {
  test(`matched price in the format ${sample}, at most 25 options`, async (t) => {
    if (!chromePath) {
      assert.ok(!process.env.CI, "Chrome not found in CI");
      t.skip("Chrome not found: set CHROME=/path/to/chrome");
      return;
    }
    await openStore(
      `money-${sample.replace(/\W+/g, "-")}`,
      `var j=document.getElementById("trimmings-data"),v=JSON.parse(j.textContent);v.money=${JSON.stringify(sample)};j.textContent=JSON.stringify(v);
       window.fetch=function(u){return Promise.resolve({ok:true,json:function(){return Promise.resolve({products:[{id:5,title:"Wax",url:"/",available:true,options:["Size"],variants:Array.from({length:40},function(_,i){return {id:i,title:"v"+i,available:i>0,price:12345670,compare_at_price:null}})}]})}})};`,
      ["storefront/trimmings-match.js", "storefront/trimmings.js"],
    );
    const v = await evaluate<{ price: string; title: string }[]>(
      `__trimmingsMatch([{product_id:7}]).then(l=>l[0].variants)`,
    );
    assert.equal(v.length, 25);
    assert.equal(v[0].title, "v1", "sold-out options are left out");
    assert.equal(v[0].price, price);
  });
}

test("slow recommendations: best sellers first, matches when they arrive", async (t) => {
  if (!chromePath) {
    assert.ok(!process.env.CI, "Chrome not found in CI");
    t.skip("Chrome not found: set CHROME=/path/to/chrome");
    return;
  }
  await openStore(
    "match-slow",
    `window.fetch=function(u){var rec=/recommendations/.test(u);
       return new Promise(function(r){setTimeout(r,rec?2000:0)}).then(function(){return {ok:true,json:function(){return Promise.resolve(rec?{products:[{id:51,title:"Wax",url:"/",available:true,options:["Title"],variants:[{id:1,title:"D",available:true,price:100}]}]}:{items:[{product_id:99}]})}}})};`,
    ["storefront/trimmings-match.js", "storefront/trimmings.js"],
  );
  const first = `document.querySelector('.trimmings__title').textContent`;
  assert.equal(await evaluate<string>(first), "Canvas tote");
  assert.equal(await waitFor<boolean>(`${first}==="Wax"`), true);
});

test("one failed recommendations request doesn't lose the other list", async (t) => {
  if (!chromePath) {
    assert.ok(!process.env.CI, "Chrome not found in CI");
    t.skip("Chrome not found: set CHROME=/path/to/chrome");
    return;
  }
  await openStore(
    "match-half",
    `window.fetch=function(u){if(/complementary/.test(u))return Promise.reject(new Error("offline"));
       return Promise.resolve({ok:true,json:function(){return Promise.resolve(/related/.test(u)?{products:[{id:51,title:"Wax",url:"/",available:true,options:["Title"],variants:[{id:1,title:"D",available:true,price:100}]}]}:{items:[{product_id:99}]})}})};`,
    ["storefront/trimmings-match.js", "storefront/trimmings.js"],
  );
  assert.equal(
    await evaluate<string>(
      `document.querySelector('.trimmings__title').textContent`,
    ),
    "Wax",
  );
});

// Dawn 15's product form redraws the drawer after its add and sends no event.
test("a redraw after the theme's own add updates the suggestions, then settles", async (t) => {
  if (!chromePath) {
    assert.ok(!process.env.CI, "Chrome not found in CI");
    t.skip("Chrome not found: set CHROME=/path/to/chrome");
    return;
  }
  await openStore(
    "theme-add",
    `window.__items=[];window.__reads=0;
     window.fetch=function(){__reads++;return Promise.resolve({ok:true,json:function(){return Promise.resolve({items:__items})}})};`,
    ["storefront/trimmings.js"],
  );
  const titles = `[...document.querySelectorAll('.trimmings__title')].map(n=>n.textContent)`;
  assert.ok((await evaluate<string[]>(titles)).includes("Canvas tote"));
  await evaluate(
    `(()=>{__items=[{product_id:1}];__reads=0;document.querySelector('[data-trimmings]').remove()})()`,
  );
  assert.equal(
    await waitFor<boolean>(
      `(t=>t.length>0&&!t.includes("Canvas tote"))(${titles})`,
    ),
    true,
  );
  await sleep(500);
  assert.equal(await evaluate<number>("__reads"), 1, "no refresh loop");
});

// Shopify's event is sent before the request; Dawn 16 sends it too.
test("a cart event's promise is waited for before the cart is read", async (t) => {
  if (!chromePath) {
    assert.ok(!process.env.CI, "Chrome not found in CI");
    t.skip("Chrome not found: set CHROME=/path/to/chrome");
    return;
  }
  await openStore(
    "event-promise",
    `window.__items=[];
     window.fetch=function(){return Promise.resolve({ok:true,json:function(){return Promise.resolve({items:__items})}})};`,
    ["storefront/trimmings.js"],
  );
  await evaluate(
    `(()=>{const e=new Event("shopify:cart:lines-update");e.promise=new Promise(r=>setTimeout(()=>{__items=[{product_id:1}];r()},300));document.dispatchEvent(e)})()`,
  );
  assert.equal(
    await waitFor<boolean>(
      `![...document.querySelectorAll('.trimmings__title')].some(n=>n.textContent==="Canvas tote")`,
    ),
    true,
  );
});

test("a late match keeps the shopper's chosen option and their place", async (t) => {
  if (!chromePath) {
    assert.ok(!process.env.CI, "Chrome not found in CI");
    t.skip("Chrome not found: set CHROME=/path/to/chrome");
    return;
  }
  await send("Emulation.setFocusEmulationEnabled", { enabled: true });
  t.after(() => send("Emulation.setFocusEmulationEnabled", { enabled: false }));
  await openStore(
    "match-late-choice",
    `window.fetch=function(u){var rec=/recommendations/.test(u);
       return new Promise(function(r){if(rec)window.__go=(window.__go||[]).concat(r);else r()}).then(function(){return {ok:true,json:function(){return Promise.resolve(rec?{products:[{id:51,title:"Wax",url:"/",available:true,options:["Title"],variants:[{id:1,title:"D",available:true,price:100}]}]}:{items:[{product_id:99}]})}}})};`,
    ["storefront/trimmings-match.js", "storefront/trimmings.js"],
  );
  const state = `(s=>({value:s.value,name:s.labels[0].textContent,price:s.closest('li').querySelector('.trimmings__price').textContent,focused:document.activeElement===s}))(document.querySelector('.trimmings__variant'))`;
  await evaluate(
    `(()=>{const s=document.querySelector('.trimmings__variant');s.focus();s.selectedIndex=s.options.length-1;s.dispatchEvent(new Event('change'))})()`,
  );
  const chosen = await evaluate<{ focused: boolean }>(state);
  assert.equal(chosen.focused, true);
  await evaluate(`__go.forEach(r=>r())`);
  assert.equal(
    await waitFor<boolean>(
      `document.querySelector('.trimmings__title').textContent==="Wax"`,
    ),
    true,
  );
  assert.deepEqual(await evaluate(state), chosen);
});

// The failed half used to be asked again by the redraw its own late answer caused.
test("a slow, half-failed match is shown and asked again only when the cart changes", async (t) => {
  if (!chromePath) {
    assert.ok(!process.env.CI, "Chrome not found in CI");
    t.skip("Chrome not found: set CHROME=/path/to/chrome");
    return;
  }
  await openStore(
    "match-slow-half",
    `window.__asked=0;window.__items=[{product_id:99,quantity:1}];
     window.fetch=function(u){var rec=/recommendations/.test(u);if(rec)__asked++;
       return new Promise(function(r){setTimeout(r,rec?1200:0)}).then(function(){
         if(/complementary/.test(u))return {ok:false,status:429};
         return {ok:true,json:function(){return Promise.resolve(rec?{products:[{id:51,title:"Wax",url:"/",available:true,options:["Title"],variants:[{id:1,title:"D",available:true,price:100}]}]}:{items:__items})}}})};`,
    ["storefront/trimmings-match.js", "storefront/trimmings.js"],
  );
  const wax = `document.querySelector('.trimmings__title').textContent==="Wax"`;
  assert.equal(await waitFor<boolean>(wax), true);
  await sleep(2500);
  assert.equal(await evaluate<number>("__asked"), 2, "no request loop");
  assert.equal(await evaluate<boolean>(wax), true);
  await evaluate(
    `(()=>{__items=[{product_id:99,quantity:2}];document.dispatchEvent(new Event("cart:updated"))})()`,
  );
  assert.equal(await waitFor<boolean>("__asked===4"), true, "asked again");
});

test("focus stays on the same product when a redraw changes the order", async (t) => {
  if (!chromePath) {
    assert.ok(!process.env.CI, "Chrome not found in CI");
    t.skip("Chrome not found: set CHROME=/path/to/chrome");
    return;
  }
  await send("Emulation.setFocusEmulationEnabled", { enabled: true });
  t.after(() => send("Emulation.setFocusEmulationEnabled", { enabled: false }));
  await openStore(
    "focus-same-product",
    `window.fetch=function(u){var rec=/recommendations/.test(u);
       return new Promise(function(r){if(rec)window.__go=(window.__go||[]).concat(r);else r()}).then(function(){return {ok:true,json:function(){return Promise.resolve(rec?{products:[{id:51,title:"Wax",url:"/",available:true,options:["Title"],variants:[{id:1,title:"D",available:true,price:100}]}]}:{items:[{product_id:99}]})}}})};
     Shopify.actions.updateCart=function(){return new Promise(function(r){window.__fail=function(){r({userErrors:[{message:"Sold out"}]})}})};`,
    ["storefront/trimmings-match.js", "storefront/trimmings.js"],
  );
  await evaluate(
    `(()=>{const b=document.querySelector('.trimmings__add');b.focus();b.click();__go.forEach(r=>r())})()`,
  );
  assert.equal(
    await waitFor<boolean>(
      `document.querySelector('.trimmings__title').textContent==="Wax"`,
    ),
    true,
  );
  await evaluate(`document.querySelector('[data-trimmings]').remove()`);
  await sleep(200);
  await evaluate(`__fail()`);
  await sleep(300);
  assert.equal(
    await evaluate<string>(`document.activeElement.textContent`),
    "Add Canvas tote",
  );
});

test("on Dawn, tabbing on during an add keeps the new place", async (t) => {
  if (!chromePath) {
    assert.ok(!process.env.CI, "Chrome not found in CI");
    t.skip("Chrome not found: set CHROME=/path/to/chrome");
    return;
  }
  await send("Emulation.setFocusEmulationEnabled", { enabled: true });
  t.after(() => send("Emulation.setFocusEmulationEnabled", { enabled: false }));
  await openStore(
    "dawn-tab-on",
    `var d=document.querySelector("cart-drawer");d.classList.add("active");
     var c=d.firstElementChild;c.id="CartDrawer";c.className="drawer__inner";c.tabIndex=-1;
     window.trapFocus=function(a,b){b.focus()};
     d.getSectionsToRender=function(){return [{id:"cart-drawer"}]};
     d.renderContents=function(){document.querySelector("[data-trimmings]").remove()};
     window.fetch=function(u){var add=u.includes("add.js");
       return new Promise(function(r){if(add)window.__done=r;else r()}).then(function(){return {ok:true,json:function(){return Promise.resolve({items:[],sections:{}})}}})};`,
    ["storefront/trimmings.js"],
  );
  await evaluate(
    `(()=>{const b=document.querySelectorAll('.trimmings__add');b[0].focus();b[0].click()})()`,
  );
  await sleep(50);
  await evaluate(
    `(()=>{document.dispatchEvent(new KeyboardEvent("keydown",{key:"Tab"}));document.querySelectorAll('.trimmings__add')[1].focus()})()`,
  );
  await sleep(50);
  await evaluate(`__done()`);
  await sleep(500);
  assert.equal(
    await evaluate<string>(`document.activeElement.textContent`),
    "Add Leather belt",
  );
});

test("adding the last suggestion leaves focus in the drawer", async (t) => {
  if (!chromePath) {
    assert.ok(!process.env.CI, "Chrome not found in CI");
    t.skip("Chrome not found: set CHROME=/path/to/chrome");
    return;
  }
  await send("Emulation.setFocusEmulationEnabled", { enabled: true });
  t.after(() => send("Emulation.setFocusEmulationEnabled", { enabled: false }));
  await openStore(
    "last-suggestion",
    `document.querySelector("[aria-modal]").tabIndex=-1;window.__items=[{product_id:2},{product_id:3}];
     Shopify.actions.updateCart=function(){__items.push({product_id:1});return Promise.resolve({})};
     window.fetch=function(){return Promise.resolve({ok:true,json:function(){return Promise.resolve({items:__items})}})};`,
    ["storefront/trimmings.js"],
  );
  await evaluate(
    `(()=>{const b=document.querySelector('.trimmings__add');b.focus();b.click()})()`,
  );
  assert.equal(
    await waitFor<boolean>(
      `document.querySelector('[data-trimmings]').hidden&&document.activeElement.getAttribute('aria-modal')==='true'`,
    ),
    true,
  );
});

// Its redraw doesn't remove our card there, and it sends no event.
test("Dawn's own cart-update message refreshes the suggestions", async (t) => {
  if (!chromePath) {
    assert.ok(!process.env.CI, "Chrome not found in CI");
    t.skip("Chrome not found: set CHROME=/path/to/chrome");
    return;
  }
  await openStore(
    "dawn-subscribe",
    `window.__items=[];document.querySelector("main").append(document.createElement("cart-items"));
     window.subscribe=function(name,cb){window.__sub=[name,cb]};
     window.fetch=function(){return Promise.resolve({ok:true,json:function(){return Promise.resolve({items:__items})}})};`,
    ["storefront/trimmings.js"],
  );
  await evaluate(
    `(()=>{__items=[{product_id:1}];__sub[1]({source:"cart-items"})})()`,
  );
  assert.equal(await evaluate<string>("__sub[0]"), "cart-update");
  assert.equal(
    await waitFor<boolean>(
      `![...document.querySelectorAll('.trimmings__title')].some(n=>n.textContent==="Canvas tote")`,
    ),
    true,
  );
});

// NVDA dropped the first update of a region that Dawn's redraw had just rebuilt, so
// "added" went unsaid (trimmings-test, 2026-12-30).
test("a drawer dialog rebuilt by the add gets a silent update before the message", async (t) => {
  if (!chromePath) {
    assert.ok(!process.env.CI, "Chrome not found in CI");
    t.skip("Chrome not found: set CHROME=/path/to/chrome");
    return;
  }
  await send("Emulation.setFocusEmulationEnabled", { enabled: true });
  t.after(() => send("Emulation.setFocusEmulationEnabled", { enabled: false }));
  await openStore(
    "dawn-rebuilt-dialog",
    `var d=document.querySelector("cart-drawer");d.classList.add("active");
     d.innerHTML='<div id="CartDrawer">'+d.innerHTML+'</div>';
     d.querySelector("[role=dialog]").className="drawer__inner";d.querySelector("[role=dialog]").tabIndex=-1;
     var clean=d.innerHTML;
     window.trapFocus=function(a,b){b.focus()};window.__log=[];
     d.getSectionsToRender=function(){return [{id:"cart-drawer"}]};
     d.renderContents=function(){d.firstElementChild.outerHTML=clean;
       new MutationObserver(function(ms){ms.forEach(function(m){m.addedNodes.forEach(function(n){if(m.target.classList.contains("trimmings-status"))__log.push(n.textContent)})})}).observe(d,{childList:true,subtree:true})};
     window.fetch=function(){return Promise.resolve({ok:true,json:function(){return Promise.resolve({items:[],sections:{}})}})};`,
    ["storefront/trimmings.js"],
  );
  await evaluate(
    `(()=>{const b=document.querySelector('.trimmings__add');b.focus();b.click()})()`,
  );
  assert.equal(await waitFor<boolean>(`__log.length>1`), true);
  assert.deepEqual(await evaluate<string[]>(`__log.slice(0,2)`), [
    "",
    "Canvas tote added to your cart.",
  ]);
  assert.match(
    await evaluate<string>(`document.activeElement.className`),
    /trimmings__add/,
  );
});
