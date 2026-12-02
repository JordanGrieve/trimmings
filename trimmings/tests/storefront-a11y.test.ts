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

function page(style: string, buttonStyle: string, dark: boolean): string {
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
<script>window.Shopify={actions:{updateCart:function(){return Promise.resolve({})}}};window.fetch=function(){return Promise.resolve({ok:true,json:function(){return Promise.resolve({items:[]})}})};</script>
<script>${script(read("storefront/trimmings.js"))}</script>
<script>${script(read("node_modules/axe-core/axe.min.js"))}</script></body></html>`;
}

const chromePath = findChrome();
let chrome: ChildProcess | undefined;
let ws: WebSocket | undefined;
let dir = "";
let nextId = 0;
const pending = new Map<
  number,
  (m: { result?: { result?: { value?: unknown } }; error?: unknown }) => void
>();

function send(method: string, params: object = {}) {
  return new Promise<{
    result?: { result?: { value?: unknown } };
    error?: unknown;
  }>((resolve) => {
    const id = ++nextId;
    pending.set(id, resolve);
    ws!.send(JSON.stringify({ id, method, params }));
  });
}

async function evaluate<T>(expression: string): Promise<T> {
  const m = await send("Runtime.evaluate", {
    expression,
    awaitPromise: true,
    returnByValue: true,
  });
  if (m.error) throw new Error(JSON.stringify(m.error));
  return m.result?.result?.value as T;
}

/** Polls `expr` in the page until truthy (or ~6 s), returning its last value. */
const waitFor = <T>(expr: string) =>
  evaluate<T>(
    `new Promise(r=>{let n=0;(function t(){const v=(${expr});if(v||n++>60)r(v);else setTimeout(t,100)})()})`,
  );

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
  chrome = spawn(chromePath, args, { stdio: "ignore" });
  const portFile = join(dir, "DevToolsActivePort");
  for (let i = 0; i < 150 && !existsSync(portFile); i++)
    await new Promise((r) => setTimeout(r, 100));
  const port = readFileSync(portFile, "utf8").split("\n")[0];
  const targets = (await (
    await fetch(`http://127.0.0.1:${port}/json/list`)
  ).json()) as { type: string; webSocketDebuggerUrl: string }[];
  ws = new WebSocket(
    targets.find((t) => t.type === "page")!.webSocketDebuggerUrl,
  );
  await new Promise((r) => ws!.addEventListener("open", r, { once: true }));
  ws.addEventListener("message", (e) => {
    const m = JSON.parse(String(e.data));
    pending.get(m.id)?.(m);
    pending.delete(m.id);
  });
});

after(() => {
  ws?.close();
  chrome?.kill();
  // Chrome can hold its profile files for a moment after exit; a leftover temp dir is harmless.
  if (dir)
    setTimeout(
      () => rmSync(dir, { recursive: true, force: true, maxRetries: 5 }),
      500,
    ).unref();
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
  test(name, async (t) => {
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
    await send("Page.navigate", { url: pathToFileURL(file).href });

    assert.ok(
      await waitFor<boolean>(
        "!!document.querySelector('[data-trimmings] .trimmings__add')",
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
      "(document.querySelector('[aria-modal=true] [role=status]')||{}).textContent||''",
    );
    assert.match(said, /Canvas tote added to your cart/);
  });
}
