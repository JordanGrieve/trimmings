// Screen-reader check of the storefront card with a real NVDA, on Windows.
//
// Drives NVDA through the card with the keys a shopper would use (H to the heading,
// Tab through the card, arrows on the option picker, Enter on Add, a failed add, D to
// the region, Escape to close the drawer) and records every phrase NVDA speaks,
// including live-region announcements and speech cancels. It then checks them against
// ENGINEERING.md §6 and prints a report. Targets:
//   dialog  the real storefront/trimmings.js + .css in a local Horizon-style drawer
//           (<dialog> opened with showModal()), with Shopify.actions stubbed
//   aria    the same in a Dawn-style drawer (role=dialog aria-modal, theme Escape key)
//   store   the deployed card on trimmings-test, Horizon preview theme 203783143798
//           (adds real lines to the dev store's cart, then clears the cart)
//   store-dawn  the same on the store's live Dawn-based theme ("test-data"). Its app
//           embed decides which app's card loads (production or staging).
//
// Not part of `npm run check`: NVDA needs a real Windows desktop, so it can't run in
// CI. Run it after changing storefront/* and before a release.
//
// One-time setup, in a scratch folder outside the repo (no repo dependencies):
//   mkdir %TEMP%\trimmings-sr && cd %TEMP%\trimmings-sr && npm init -y
//   npm i @guidepup/guidepup@0.40.0 @guidepup/setup@0.29.3
//   set GUIDEPUP_SCREEN_READERS_PATH=%TEMP%\trimmings-sr\screen-readers
//   npx guidepup install nvda
// That downloads a portable NVDA (about 60 MB) into the folder: no admin rights, no
// install. The first time NVDA starts, Windows Firewall may ask about nvda.exe (its
// local relay listens on port 6837): Cancel is fine, the script only uses 127.0.0.1.
//
// Run (from trimmings/):
//   node scripts/sr-nvda-card.mjs [dialog] [aria] [store] [store-dawn]   (default: dialog aria)
//   SR_CARD=local       store target: block the deployed card and run this checkout's
//                       build (extensions/trimmings-cart/assets/trimmings.js) instead,
//                       to check a card change on the real theme before releasing it
//   SR_TOOLS=<folder>   scratch folder above (default %TEMP%\trimmings-sr)
//   CHROME=<path>       Chrome or Edge, if not found
//   store mode reads DEV_STORE_PASSWORD from the environment or from trimmings/.env
//   (ENV_FILE=<path> for another .env, e.g. the main checkout's from a worktree). It is
//   never printed.
//
// While it runs (about 1–2 minutes per target) NVDA speaks aloud and sends keys to the
// window in front. The script checks before every key that its Chrome window is in
// front and stops otherwise, so keys never land in another app. It won't start while
// another NVDA is running (only one can run per Windows session). It quits NVDA and
// Chrome at the end. Exit code 1 if a required check fails. The full timeline is
// written to %TEMP%\trimmings-sr-results.json.
//
// What it can't tell you: VoiceOver/TalkBack, or themes other than these two shapes.
import { execFileSync, spawn } from "node:child_process";
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = join(import.meta.dirname, "..");
const TOOLS = process.env.SR_TOOLS || join(tmpdir(), "trimmings-sr");
process.env.GUIDEPUP_SCREEN_READERS_PATH ||= join(TOOLS, "screen-readers");
const HARNESS_TITLE = "Trimmings NVDA check";
// Dev store only. Never point this at a live store.
const STORE = "https://trimmings-test.myshopify.com";
const STORE_PAGE = `${STORE}/?preview_theme_id=203783143798`;
const STORE_DAWN_PAGE = `${STORE}/`; // the live theme, Dawn-based "test-data"
const isStore = (kind) => kind === "store" || kind === "store-dawn";
const storePage = (kind) =>
  kind === "store-dawn" ? STORE_DAWN_PAGE : STORE_PAGE;

if (process.platform !== "win32") {
  console.error("NVDA runs on Windows only.");
  process.exit(2);
}
let guidepup, NVDAClient;
try {
  const req = createRequire(join(TOOLS, "package.json"));
  guidepup = req("@guidepup/guidepup");
  // Tapping the client's events gives a timeline of everything NVDA says, not just
  // speech that follows a key we pressed (live regions speak on their own).
  ({ NVDAClient } = req("@guidepup/guidepup/lib/windows/NVDA/NVDAClient.js"));
} catch {
  console.error(
    `@guidepup/guidepup not found in ${TOOLS}. See the setup steps at the top of this file.`,
  );
  process.exit(2);
}
const { nvda } = guidepup;

const chromePath = [
  process.env.CHROME,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
].find((p) => p && existsSync(p));
if (!chromePath) {
  console.error("Chrome or Edge not found: set CHROME=/path/to/chrome.exe");
  process.exit(2);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const read = (p) => readFileSync(join(ROOT, p), "utf8");

// ---- What NVDA says -------------------------------------------------------------
const t0 = Date.now();
const timeline = [];
const emit = NVDAClient.prototype.emit;
NVDAClient.prototype.emit = function (event, ...args) {
  if (event === "speak")
    timeline.push({ t: Date.now() - t0, speak: String(args[0]) });
  if (event === "cancel") timeline.push({ t: Date.now() - t0, cancel: true });
  return emit.call(this, event, ...args);
};

// ---- The local harness page -----------------------------------------------------
function product(id, title, sizes, compareAt) {
  return {
    id,
    title,
    url: `#product-${id}`,
    available: true,
    image: "data:image/gif;base64,R0lGODlhAQABAAAAACw=",
    imageAlt: title,
    options: sizes.length > 1 ? ["Size"] : ["Title"],
    variants: (sizes.length ? sizes : ["Default"]).map((t, i) => ({
      id: id * 10 + i,
      title: t,
      available: true,
      price: ["£24.00", "£26.00", "£28.00"][i] ?? "£24.00",
      compareAt,
    })),
  };
}

function page(kind) {
  const data = {
    config: {
      enabled: true,
      style: "row",
      buttonStyle: "outline",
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
      product(3, "Silk scarf", [], null),
    ],
  };
  const inner = `<button type="button" class="close">Close cart</button><h2 id="dh">Your cart</h2>`;
  // Horizon: <dialog> opened with showModal(), card appended to .cart-drawer__items.
  // Dawn: role=dialog aria-modal, card inserted before .drawer__footer; the theme
  // closes it on Escape with its own keydown handler.
  const drawer =
    kind === "dialog"
      ? `<cart-drawer-component><dialog class="cart-drawer__dialog" aria-labelledby="dh">${inner}<div class="cart-drawer__items"><ul><li>Linen shirt, quantity 1, £40.00</li></ul></div><div class="cart-drawer__summary"><button type="button">Check out</button></div></dialog></cart-drawer-component>`
      : `<cart-drawer><div role="dialog" aria-modal="true" aria-labelledby="dh">${inner}<ul><li>Linen shirt, quantity 1, £40.00</li></ul><div class="drawer__footer"><button type="button">Check out</button></div></div></cart-drawer>`;
  const script = (s) => s.replace(/<\/script/gi, "<\\/script");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${HARNESS_TITLE}</title>
<style>body{margin:0;font:16px system-ui;color:#1d1d1b;background:#fff}cart-drawer>[role=dialog]{position:fixed;inset:0 0 0 auto;width:420px;background:#fff;border-left:1px solid #888;padding:16px;overflow:auto}cart-drawer[hidden]{display:none}dialog{margin:0 0 0 auto;height:100vh;max-height:none;width:420px}${read("storefront/trimmings.css")}</style></head><body>
<header><a href="#">Shop</a></header><main><h1>Shop</h1><p>Store page behind the drawer.</p></main>
${drawer}
<script type="application/json" id="trimmings-data">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>
<script>
// Shopify.actions stub: resolves after 300 ms, and /cart.js then reports the added
// product so the card drops it, as on a real store.
window.__added=[];
window.Shopify={actions:{updateCart:function(req){return new Promise(function(res){setTimeout(function(){var v=Number(req.lines[0].merchandiseId.split("/").pop());__added.push(Math.floor(v/10));res({})},300)})}}};
window.fetch=function(){return Promise.resolve({ok:true,json:function(){return Promise.resolve({items:__added.map(function(p){return{product_id:p}})})}})};
document.addEventListener("keydown",function(e){if(e.key==="Escape"){var d=document.querySelector("cart-drawer");if(d)d.hidden=true}});
</script>
<script>${script(read("storefront/trimmings.js"))}</script></body></html>`;
}

// ---- Chrome over the DevTools protocol (same approach as tests/storefront-a11y) --
let chrome, ws, dir, harnessFile;
let nextId = 0;
const pending = new Map();

function send(method, params = {}) {
  const id = ++nextId;
  return new Promise((resolve, reject) => {
    pending.set(id, resolve);
    ws.send(JSON.stringify({ id, method, params }));
    setTimeout(
      () =>
        pending.has(id) &&
        (pending.delete(id), reject(new Error(`timed out: ${method}`))),
      20000,
    );
  });
}
// Errors carry the page's exception only, never the expression (which may hold the
// storefront password).
async function evaluate(expression) {
  const m = await send("Runtime.evaluate", {
    expression,
    awaitPromise: true,
    returnByValue: true,
  });
  const ex = m.result?.exceptionDetails;
  if (m.error || ex)
    throw new Error(
      `page: ${m.error?.message ?? ex.exception?.description ?? ex.text}`,
    );
  return m.result?.result?.value;
}
// The expression may throw while the page is still loading (an element not there
// yet): treat that as "not yet" and keep polling until `tries` runs out.
const waitFor = (expr, tries = 100) =>
  evaluate(
    `new Promise(r=>{let n=0;(function t(){let v;try{v=(${expr})}catch(e){}if(v||n++>${tries})r(v);else setTimeout(t,100)})()})`,
  );
// Waits for a fresh page at `url`. Polls from here rather than inside the page,
// because a navigation destroys the page's context mid-poll (evaluate then throws).
async function loaded(url) {
  const prefix = JSON.stringify(url.split("?")[0]);
  for (let i = 0; i < 150; i++) {
    const ok = await evaluate(
      `!window.__srOld && location.href.startsWith(${prefix}) && document.readyState === "complete"`,
    ).catch(() => false); // context destroyed mid-navigation: not loaded yet
    if (ok) return;
    await sleep(200);
  }
  throw new Error(`page did not load: ${url.split("?")[0]}`);
}
// Navigation starts from the page itself: Chrome opens on the first URL (so the page,
// not the address bar, has keyboard focus) and a browser-side navigation could hand
// focus back to the address bar. __srOld marks the page we are leaving.
async function navigate(url) {
  await evaluate(
    `window.__srOld = true, location.href = ${JSON.stringify(url)}, true`,
  );
  await loaded(url);
}

async function startChrome(url) {
  dir = mkdtempSync(join(tmpdir(), "trimmings-sr-"));
  chrome = spawn(
    chromePath,
    [
      "--no-first-run",
      "--no-default-browser-check",
      "--disable-extensions",
      "--force-renderer-accessibility",
      "--remote-debugging-port=0",
      "--window-position=0,0",
      "--window-size=1200,1100",
      `--user-data-dir=${dir}`,
      url,
    ],
    { stdio: "ignore" },
  );
  let port = "";
  for (let i = 0; i < 150 && !/^\d+$/.test(port); i++) {
    await sleep(100);
    const f = join(dir, "DevToolsActivePort");
    if (existsSync(f)) port = readFileSync(f, "utf8").split(/\r?\n/)[0].trim();
  }
  if (!port) throw new Error("Chrome did not start its DevTools server");
  let target;
  for (let i = 0; i < 50 && !target; i++) {
    const list = await (
      await fetch(`http://127.0.0.1:${port}/json/list`)
    ).json();
    target = list.find((t) => t.type === "page");
    if (!target) await sleep(100);
  }
  if (!target) throw new Error("Chrome has no page");
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => {
    ws.addEventListener("open", res, { once: true });
    ws.addEventListener(
      "error",
      () => rej(new Error("could not connect to Chrome")),
      { once: true },
    );
  });
  ws.addEventListener("message", (e) => {
    const m = JSON.parse(String(e.data));
    const r = m.id !== undefined && pending.get(m.id);
    if (r) (pending.delete(m.id), r(m));
  });
}

async function stopChrome() {
  try {
    ws?.close();
  } catch {
    /* already closed */
  }
  if (chrome && chrome.exitCode === null) {
    const gone = new Promise((r) => chrome.once("exit", r));
    chrome.kill();
    await Promise.race([gone, sleep(3000)]);
  }
  // Chrome can hold profile files briefly after exit on Windows.
  if (dir)
    rmSync(dir, {
      recursive: true,
      force: true,
      maxRetries: 10,
      retryDelay: 200,
    });
  chrome = ws = dir = undefined;
}

// ---- The window in front --------------------------------------------------------
// document.hasFocus() is no use for this (Chrome says true while another app is in
// front), and guidepup's windowsActivate starts chrome.exe again when its path check
// misses, which opens a window in the user's own Chrome. So: PowerShell + user32.
// Windows only lets the process that sent the last input take the foreground, so
// `activate` first taps F24 (bound to nothing) and attaches to the foreground thread.
// Windows are matched by the process we spawned, not by title, so the user's own
// Chrome (which may have the same store open) is never brought forward.
const WIN32 = `Add-Type -Name W -Namespace U -MemberDefinition '
[DllImport("user32.dll")] public static extern System.IntPtr GetForegroundWindow();
[DllImport("user32.dll", CharSet=CharSet.Unicode)] public static extern int GetWindowText(System.IntPtr h, System.Text.StringBuilder s, int n);
[DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(System.IntPtr h, out uint p);
[DllImport("kernel32.dll")] public static extern uint GetCurrentThreadId();
[DllImport("user32.dll")] public static extern bool AttachThreadInput(uint a, uint b, bool f);
[DllImport("user32.dll")] public static extern bool SetForegroundWindow(System.IntPtr h);
[DllImport("user32.dll")] public static extern bool ShowWindow(System.IntPtr h, int c);
[DllImport("user32.dll")] public static extern void keybd_event(byte v, byte s, uint f, System.UIntPtr e);';
[uint32]$fgPid = 0; $fgw = [U.W]::GetForegroundWindow(); $fgThread = [U.W]::GetWindowThreadProcessId($fgw, [ref]$fgPid);`;
function win(op) {
  const ps =
    op === "activate"
      ? `${WIN32} $h = (Get-Process -Id ${chrome.pid} -ErrorAction SilentlyContinue).MainWindowHandle; if ($h) { [U.W]::keybd_event(0x87, 0, 0, [UIntPtr]::Zero); [U.W]::keybd_event(0x87, 0, 2, [UIntPtr]::Zero); $me = [U.W]::GetCurrentThreadId(); [void][U.W]::AttachThreadInput($me, $fgThread, $true); [void][U.W]::ShowWindow($h, 9); [void][U.W]::SetForegroundWindow($h); [void][U.W]::AttachThreadInput($me, $fgThread, $false) }`
      : `${WIN32} $s = New-Object System.Text.StringBuilder 512; [void][U.W]::GetWindowText($fgw, $s, 512); "$fgPid|" + $s.ToString()`;
  return execFileSync(
    "powershell.exe",
    ["-NoProfile", "-NonInteractive", "-Command", ps],
    { encoding: "utf8" },
  ).trim();
}
// "<pid>|<title>" of the window in front.
const front = () => {
  const [pid, ...title] = win("front").split("|");
  return { mine: Number(pid) === chrome?.pid, title: title.join("|") };
};
async function guardFocus() {
  // NVDA's keys go to whatever window is in front (on a first run that can be a
  // Windows Firewall prompt for nvda.exe). Stop rather than type into another app.
  if (front().mine) return;
  win("activate");
  await sleep(2500); // NVDA needs a moment to catch up with the new foreground window
  const now = front();
  if (!now.mine)
    throw new Error(
      `"${now.title}" is in front, not our Chrome window; stopped so no keys go to another window`,
    );
}

// ---- Steps ----------------------------------------------------------------------
const MODAL = "dialog[open], [aria-modal=true]";
const steps = [];
const focusInfo = () =>
  evaluate(
    `(()=>{const a=document.activeElement;const m=a&&a.closest("[aria-modal=true],dialog");return{text:a&&a!==document.body?(a.textContent||a.getAttribute("aria-label")||"").trim().slice(0,80).replace(/\\s+/g," "):"",tag:a?a.tagName.toLowerCase():"",inDialog:!!m,disabled:a?a.getAttribute("aria-disabled"):null}})()`,
  );

async function step(name, action, settleMs = 1200) {
  await guardFocus();
  const from = timeline.length;
  await action();
  await sleep(settleMs);
  const spoken = timeline.slice(from);
  const said = spoken
    .filter((e) => e.speak !== undefined)
    .map((e) => e.speak)
    .filter(Boolean);
  const s = { name, said, events: spoken, focus: await focusInfo() };
  steps.push(s);
  console.log(
    `\n▶ ${name}\n  NVDA: ${said.length ? said.map((x) => JSON.stringify(x)).join("\n        ") : "(nothing)"}\n  focus: <${s.focus.tag}> "${s.focus.text}"${s.focus.inDialog ? " (in dialog)" : " (OUTSIDE dialog)"}`,
  );
  return s;
}
const joined = (s) => s.said.join(" | ");
const has = (s, text) => joined(s).toLowerCase().includes(text.toLowerCase());
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Press a key through NVDA (it injects the key, as a keyboard would).
const key = (k) => () => nvda.press(k);
const cmd = (c) => () => nvda.perform(nvda.keyboardCommands[c]);

// level "must" fails the run; "known" is a gap already listed in ENGINEERING.md §12
// (make it "must" once fixed); "note" is worth knowing but not a failure.
const results = [];
function expect(kind, label, ok, detail, level = "must") {
  results.push({ kind, label, ok: !!ok, detail, level });
  const tag = ok
    ? "PASS"
    : level === "must"
      ? "FAIL"
      : level === "known"
        ? "KNOWN"
        : "NOTE";
  console.log(`  ${tag}  ${label}${detail ? `  (${detail})` : ""}`);
}

function storePassword() {
  if (process.env.DEV_STORE_PASSWORD) return process.env.DEV_STORE_PASSWORD;
  const file = process.env.ENV_FILE || join(ROOT, ".env");
  const m =
    existsSync(file) &&
    readFileSync(file, "utf8").match(/^DEV_STORE_PASSWORD=(.*)$/m);
  if (!m) throw new Error(`DEV_STORE_PASSWORD not set and not in ${file}`);
  return m[1].trim().replace(/^(["'])(.*)\1$/, "$2");
}

// The deployed card is blocked and this checkout's build runs in its place, on every
// page from here on (the theme's own markup, settings and products stay as deployed).
async function useLocalCard() {
  const build = readFileSync(
    join(ROOT, "extensions/trimmings-cart/assets/trimmings.js"),
    "utf8",
  );
  for (const [method, params] of [
    ["Network.enable", {}],
    ["Page.enable", {}],
    [
      "Network.setBlockedURLs",
      { urls: ["*/extensions/*/assets/trimmings.js*"] },
    ],
    [
      "Page.addScriptToEvaluateOnNewDocument",
      {
        source: `document.addEventListener('DOMContentLoaded',function(){window.__srDeployedRan=!!window.__trimmings;var s=document.createElement('script');s.textContent=${JSON.stringify(build)};document.body.appendChild(s)})`,
      },
    ],
  ]) {
    const m = await send(method, params);
    if (m.error) throw new Error(`${method}: ${m.error.message}`);
  }
  console.log("  (card: this checkout's build, not the deployed one)");
}

async function openStore(kind) {
  if (await evaluate("!!document.querySelector('input[type=password]')")) {
    await evaluate(
      `(()=>{const i=document.querySelector('input[type=password]');i.value=${JSON.stringify(storePassword())};i.form.submit();return true})()`,
    );
    await sleep(4000);
  }
  // A cart with one non-suggested product, so the drawer has something in it.
  await navigate(storePage(kind));
  const variant = await evaluate(`(async()=>{
    await fetch('/cart/clear.js',{method:'POST'});
    const s=new Set((JSON.parse(document.getElementById('trimmings-data')?.textContent||'{"products":[]}').products||[]).map(p=>p.id));
    const ps=(await (await fetch('/products.json?limit=50')).json()).products;
    const p=ps.find(p=>!s.has(p.id)&&p.variants.some(v=>v.available))||ps.find(p=>p.variants.some(v=>v.available));
    return p&&p.variants.find(v=>v.available).id})()`);
  if (!variant) throw new Error("no available product on the dev store");
  await evaluate(
    `fetch('/cart/add.js',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({items:[{id:${variant},quantity:1}]})}).then(r=>r.status)`,
  );
  await navigate(storePage(kind));
  if (
    !(await waitFor(
      "!!document.getElementById('trimmings-data') && window.__trimmings",
    ))
  )
    throw new Error(`the Trimmings app embed is not on ${storePage(kind)}`);
}

async function run(kind) {
  console.log(
    `\n=== ${{ dialog: "Local harness, Horizon-style <dialog>", aria: "Local harness, Dawn-style role=dialog aria-modal", store: `Dev store, ${STORE_PAGE}`, "store-dawn": `Dev store, live Dawn-based theme, ${STORE_DAWN_PAGE}` }[kind]} ===`,
  );
  if (!isStore(kind)) {
    harnessFile = join(tmpdir(), `trimmings-sr-${kind}.html`);
    writeFileSync(harnessFile, page(kind));
  }
  const first = isStore(kind)
    ? `${STORE}/password`
    : pathToFileURL(harnessFile).href;
  await startChrome(first);
  try {
    await loaded(first);
    if (isStore(kind) && process.env.SR_CARD === "local") await useLocalCard();
    if (isStore(kind)) await openStore(kind);
    if (
      isStore(kind) &&
      process.env.SR_CARD === "local" &&
      (await evaluate("window.__srDeployedRan !== false"))
    )
      throw new Error(
        "the deployed card ran before the local build (blocking it failed)",
      );
    if (
      !(await waitFor(
        "!!document.querySelector('[data-trimmings] .trimmings__add')",
      ))
    )
      throw new Error("card did not render");
    await sleep(1500); // NVDA's Speech Viewer opens in front on start
    await guardFocus();

    // Open the drawer the way a shopper does, with focus moving into it. Doing it
    // after the window is in front gives NVDA a focus event to follow; without one it
    // can keep reading the window it had before.
    const openDrawer =
      kind === "store-dawn"
        ? // Dawn's cart-drawer.js turns the header cart icon into the drawer's opener.
          "Promise.race([customElements.whenDefined('cart-drawer'),new Promise((_,j)=>setTimeout(()=>j(new Error('cart-drawer never defined')),15000))]).then(()=>{const b=document.querySelector('#cart-icon-bubble');if(!b)throw new Error('no #cart-icon-bubble on this theme');b.click();return true})"
        : kind === "store"
          ? // Horizon opens the drawer from the header's Cart button (on:click="#cart-drawer/toggle"),
            // and wires it up after load, so wait for its components first.
            "Promise.race([customElements.whenDefined('cart-drawer-component'),new Promise((_,j)=>setTimeout(()=>j(new Error('cart-drawer-component never defined')),15000))]).then(()=>{const b=document.querySelector('[aria-controls=cart-drawer]');if(!b)throw new Error('no Cart button with aria-controls=cart-drawer on this theme');if(b.getAttribute('aria-expanded')!=='true')b.click();return true})"
          : kind === "dialog"
            ? "document.querySelector('dialog').open || document.querySelector('dialog').showModal(), document.querySelector('.close').focus(), true"
            : "document.querySelector('.close').focus(), true";
    let open;
    for (let i = 0; i < 3 && !(open && has(open, "dialog")); i++) {
      if (i) {
        // NVDA sometimes misses the window coming to the front: move focus out and
        // back so it gets a fresh focus event.
        await evaluate(
          `(()=>{const m=document.querySelector(${JSON.stringify(MODAL)});const f=document.activeElement;if(f)f.blur();if(m){const b=m.querySelector('button');if(b)b.focus()}return true})()`,
        );
        win("activate");
        await sleep(1500);
      }
      open = await step(
        "Open the cart drawer",
        () => evaluate(openDrawer),
        3000,
      );
    }
    if (!has(open, "dialog"))
      throw new Error("NVDA did not follow focus into the drawer");

    const card = await evaluate(
      `(()=>{const s=document.querySelector('[data-trimmings]');return{heading:s.querySelector('.trimmings__heading').textContent,cards:[...s.querySelectorAll('.trimmings__card')].map(li=>({title:li.querySelector('.trimmings__title').textContent,label:li.querySelector('label')&&li.querySelector('label').textContent,options:li.querySelector('select')?[...li.querySelector('select').options].map(o=>o.text):null}))}})()`,
    );
    console.log(
      `  card: "${card.heading}", ${card.cards.length} product(s): ${card.cards.map((c) => c.title + (c.options ? ` [${c.options.join("/")}]` : "")).join(", ")}`,
    );

    // 1. H to the card heading.
    let h;
    for (let i = 0; i < 8; i++) {
      h = await step(`H (next heading) #${i + 1}`, cmd("moveToNextHeading"));
      if (has(h, card.heading)) break;
    }
    expect(
      kind,
      "H reaches the card heading as level 3",
      new RegExp(`${esc(card.heading)}.*heading.*level 3`, "i").test(joined(h)),
      joined(h),
    );
    // trimmings.css uppercases the heading and Chrome passes the capitals on, so the
    // heading and region name are spoken (and brailled) in capitals.
    expect(
      kind,
      "Heading text spoken as written, not in capitals",
      joined(h).includes(card.heading),
      joined(h),
      "note",
    );

    // 2. Tab through the card up to the first product with an option picker (or the
    // first product), and add that one.
    let target = card.cards.findIndex((c) => c.options);
    if (target < 0) target = 0;
    let addStep;
    for (let i = 0; i <= target; i++) {
      const c = card.cards[i];
      let link = await step(`Tab to "${c.title}"`, key("Tab"));
      if (i === 0) {
        // NVDA's Tab after H usually starts at the heading, but on Dawn (focus parked
        // on the drawer's own container) it started from there instead (2026-12-03).
        // A shopper then tabs on through the cart lines, so do the same, and say so.
        let extra = 0;
        while (
          extra < 15 &&
          !(await evaluate(
            "!!(document.activeElement && document.activeElement.closest('[data-trimmings]'))",
          ))
        ) {
          extra++;
          link = await step(
            "Tab again (focus was outside the card)",
            key("Tab"),
          );
        }
        expect(
          kind,
          "Tab after H starts at the card",
          extra === 0,
          `${extra} more Tab presses: Tab started from the theme's focus, not the heading`,
          "note",
        );
      }
      expect(
        kind,
        `Tab: "${c.title}, link"`,
        new RegExp(`${esc(c.title)}, link`, "i").test(joined(link)),
        joined(link),
      );
      if (c.options) {
        const sel = await step("Tab to its option picker", key("Tab"));
        expect(
          kind,
          `Option picker: "${c.label}, combo box, ${c.options[0]}"`,
          new RegExp(
            `${esc(c.label)}, combo ?box, ${esc(c.options[0])}`,
            "i",
          ).test(joined(sel)),
          joined(sel),
        );
        if (i === target && c.options.length > 1) {
          const down = await step(
            "ArrowDown on the option picker",
            key("ArrowDown"),
          );
          expect(
            kind,
            `ArrowDown reads the new option "${c.options[1]}"`,
            has(down, c.options[1]),
            joined(down),
          );
          const price = await evaluate(
            `(()=>{const li=[...document.querySelectorAll('[data-trimmings] .trimmings__card')][${i}];const sel=li.querySelector('select');const d=JSON.parse(document.getElementById('trimmings-data').textContent);const v=d.products.flatMap(p=>p.variants).find(v=>String(v.id)===sel.value);return{shown:li.querySelector('.trimmings__now').textContent,expected:v&&v.price}})()`,
          );
          expect(
            kind,
            "Price shows the chosen option's price",
            price.shown === price.expected,
            `${price.shown} (expected ${price.expected})`,
          );
          expect(
            kind,
            "New price spoken when the option changes",
            has(down, price.expected),
            joined(down),
            "note",
          );
        }
      }
      addStep = await step(`Tab to Add (${c.title})`, key("Tab"));
      expect(
        kind,
        `Tab: "Add ${c.title}, button" (name starts with visible "Add")`,
        new RegExp(`\\bAdd ${esc(c.title)}, button`, "i").test(joined(addStep)),
        joined(addStep),
      );
    }

    // 3. Enter on Add: the announcement, once, not cut off, focus kept in the drawer.
    const title = card.cards[target].title;
    const added = await step(
      `Enter on Add (${title})`,
      key("Enter"),
      isStore(kind) ? 6000 : 3500,
    );
    const msg = `${title} added to your cart.`;
    const addCount = added.said.filter((x) => x.includes(msg)).length;
    expect(kind, `"${msg}" is spoken`, addCount >= 1, joined(added));
    expect(
      kind,
      "Announced once (no double announcement)",
      addCount === 1,
      `${addCount}×`,
    );
    const addIdx = added.events.findIndex((e) => e.speak?.includes(msg));
    const cancelledAfter =
      addIdx >= 0 && added.events.slice(addIdx + 1).some((e) => e.cancel);
    expect(
      kind,
      "Announcement not cut off by a speech cancel",
      !cancelledAfter,
      cancelledAfter ? "a cancel followed it" : "",
    );
    expect(
      kind,
      "Focus stays in the drawer after the add",
      added.focus.inDialog && added.focus.tag !== "body",
      `<${added.focus.tag}> ${added.focus.text}`,
    );
    const focusIdx = added.said.findIndex((x) => /Add .*, button/i.test(x));
    expect(
      kind,
      "The add is confirmed before focus lands on another product's Add button",
      focusIdx < 0 || focusIdx > added.said.findIndex((x) => x.includes(msg)),
      joined(added),
      "note",
    );
    expect(
      kind,
      "Added product dropped from the card",
      await waitFor(
        `![...document.querySelectorAll('[data-trimmings] .trimmings__title')].some(a=>a.textContent===${JSON.stringify(title)})`,
        30,
      ),
    );

    // 4. A failed add, on whatever Add button focus landed on.
    // The card adds through Shopify.actions when the theme has it (the harness and
    // Horizon do) and through /cart/add.js on Dawn, so fail both.
    const canFail =
      added.focus.tag === "button" &&
      /^Add /.test(added.focus.text) &&
      (await evaluate(
        "!!(window.Shopify&&Shopify.actions&&typeof Shopify.actions.updateCart==='function')",
      ));
    let failed, stubbed;
    if (canFail) {
      const other = added.focus.text.replace(/^Add\s*/, "");
      await evaluate(
        "window.__srFailCalls=0, window.__realUpdateCart=Shopify.actions.updateCart, Shopify.actions.updateCart=function(){window.__srFailCalls++;return Promise.reject(new Error('screen-reader test'))}, window.__realFetch=window.fetch, window.fetch=function(u){if(!String(u&&u.url||u).includes('/cart/add'))return window.__realFetch.apply(this,arguments);window.__srFailCalls++;return Promise.reject(new Error('screen-reader test'))}, true",
      );
      failed = await step(
        `Enter on Add (${other}), add fails`,
        key("Enter"),
        3500,
      );
      // A theme can replace Shopify.actions or make it read-only (seen on the dev
      // store's Horizon, 2026-12-03): then the add really happened and nothing failed.
      stubbed = await evaluate(
        "Shopify.actions.updateCart=window.__realUpdateCart, window.fetch=window.__realFetch, window.__srFailCalls>0",
      );
    }
    if (canFail && !stubbed) {
      expect(
        kind,
        "Failed add checked",
        false,
        "the card called neither stub, so the add went through: failure path not tested here",
        "note",
      );
    } else if (canFail) {
      const other = added.focus.text.replace(/^Add\s*/, "");
      expect(
        kind,
        `"Sorry, ${other} could not be added. Please try again." is spoken`,
        has(failed, `Sorry, ${other} could not be added. Please try again.`),
        joined(failed),
      );
      expect(
        kind,
        "Button usable again after the failure",
        failed.focus.disabled === null && failed.focus.tag === "button",
        JSON.stringify(failed.focus),
      );
      expect(
        kind,
        "Failure shown visibly, not only announced",
        // The words under the product (showAddError() in trimmings.js), outside the hidden text.
        await evaluate(
          `[...document.querySelectorAll('[data-trimmings] .trimmings__error')].some(n=>!n.closest('.trimmings-vh')&&n.getClientRects().length&&/Couldn't add/.test(n.textContent))`,
        ),
        "trimmings.js showAddError()",
      );
    } else {
      expect(
        kind,
        "Failed add checked",
        false,
        `focus after the add was <${added.focus.tag}> "${added.focus.text}", not an Add button, or the page has no Shopify.actions`,
      );
    }

    // 5. D to the card region, from the top of the drawer.
    await evaluate(
      `(()=>{const b=document.querySelector(${JSON.stringify(MODAL)}).querySelector('button');b.focus();return true})()`,
    );
    await sleep(1500);
    let d;
    for (let i = 0; i < 8; i++) {
      d = await step(`D (next landmark) #${i + 1}`, cmd("moveToNextLandmark"));
      if (has(d, card.heading)) break;
    }
    expect(
      kind,
      "D reaches the card as a labelled region",
      new RegExp(`${esc(card.heading)}, region`, "i").test(joined(d)),
      joined(d),
    );

    // 6. Escape on a card button still closes the theme's drawer.
    await evaluate(
      "document.querySelector('[data-trimmings] .trimmings__add').focus(), true",
    );
    await sleep(1500);
    const escStep = await step("Escape on a card button", key("Escape"), 2000);
    const closed = await evaluate(
      "(()=>{const s=document.querySelector('[data-trimmings]');const m=s&&s.closest('dialog,[role=dialog]');if(!m)return true;return m.tagName==='DIALOG'?!m.open:(!!m.closest('[hidden]')||!m.getClientRects().length||getComputedStyle(m).visibility==='hidden')})()",
    );
    expect(
      kind,
      "Escape closes the drawer (not swallowed by the card)",
      closed,
      joined(escStep),
    );
  } finally {
    if (isStore(kind) && ws) {
      // Leave the dev store's cart as we found it (empty). Not fatal, but say so.
      const cleared = await evaluate(
        "fetch('/cart/clear.js',{method:'POST'}).then(r=>r.ok)",
      ).catch((e) => e.message);
      if (cleared !== true)
        console.warn(
          `  warning: could not clear the dev store cart (${cleared})`,
        );
    }
    await stopChrome();
    if (harnessFile) rmSync(harnessFile, { force: true });
    harnessFile = undefined;
  }
}

// ---- Main -----------------------------------------------------------------------
const KINDS = ["dialog", "aria", "store", "store-dawn"];
const args = process.argv.slice(2);
const bad = args.filter((a) => !KINDS.includes(a));
if (bad.length) {
  console.error(`Unknown target ${bad.join(", ")}. Use: ${KINDS.join(", ")}`);
  process.exit(2);
}
// Only one NVDA can run at a time and guidepup's start() quits any that is running.
// Don't take the user's (or another session's) screen reader away from them.
if (
  /nvda\.exe/i.test(
    execFileSync("tasklist", ["/FI", "IMAGENAME eq nvda.exe"], {
      encoding: "utf8",
    }),
  )
) {
  console.error(
    "NVDA is already running. Close it (or wait for whatever is using it) and run again.",
  );
  process.exit(2);
}
let failedRun = false;
// Cleanup on the way out: a failure here must not hide the error that got us here.
const stopAll = async () => {
  await stopChrome().catch((e) => console.warn("  Chrome:", e.message));
  await nvda.stop().catch(() => undefined); // rejects when NVDA isn't running: fine
};
process.once("SIGINT", () => stopAll().then(() => process.exit(130)));
// If NVDA goes away mid-run (another NVDA started, say), guidepup's reconnect throws
// outside our awaits. Still close Chrome and NVDA.
process.once("uncaughtException", (e) => {
  console.error("\nStopped:", e.message);
  stopAll().then(() => process.exit(1));
});
try {
  console.log("NVDA (portable) from", process.env.GUIDEPUP_SCREEN_READERS_PATH);
  // A fresh NVDA per target: after one Chrome window closes, NVDA has been seen to
  // stay silent for the next.
  for (const k of args.length ? args : ["dialog", "aria"]) {
    await nvda.start({ capture: "all" });
    await run(k);
    await nvda.stop();
  }
} catch (e) {
  failedRun = true;
  console.error("\nStopped:", e.message);
} finally {
  await stopAll();
}

const out = join(tmpdir(), "trimmings-sr-results.json");
writeFileSync(out, JSON.stringify({ steps, results, timeline }, null, 2));
const must = results.filter((r) => r.level === "must");
const fails = must.filter((r) => !r.ok);
console.log(
  `\n${must.length - fails.length}/${must.length} required checks passed${failedRun ? " (run stopped early)" : ""}. Full log: ${out}`,
);
for (const r of results.filter((x) => !x.ok))
  console.log(
    `  ${r.level === "must" ? "FAIL" : r.level === "known" ? "KNOWN" : "NOTE"} [${r.kind}] ${r.label}`,
  );
process.exit(failedRun || fails.length ? 1 : 0);
