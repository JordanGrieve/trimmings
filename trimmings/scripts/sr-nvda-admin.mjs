// Screen-reader check of the admin pages with a real NVDA, on Windows (ENGINEERING.md
// §6, "NVDA, admin"). Runs the steps a person would, inside the real Shopify admin on
// the dev store, and checks what NVDA says:
//   Setup  H through the headings (levels in order, step headings read); a save with
//          the Heading field empty moves focus to the error summary, whose "Go to"
//          button opens the right step and puts focus on its heading.
//   Home   Tab reaches the sales chart; the arrow keys move between bars and each
//          bar's label is read; "Show as table" swaps in the table and keeps focus.
//          The chart only exists once the store has card sales; without them the
//          script says so and checks the empty state's heading instead.
//
// It needs a signed-in Shopify admin, so it uses its own Chrome profile (not yours):
// the first run opens Chrome on the sign-in page and waits up to 15 minutes for you to
// sign in there. Later runs reuse the profile (SR_ADMIN_PROFILE, default
// %TEMP%\trimmings-sr-admin-profile). Delete that folder when you're done: it holds a
// Shopify admin session.
//
// Dev store only: every key press first checks that the page in front is this app on
// trimmings-test, and stops otherwise. It changes no settings: the Heading field is
// typed back to its old value after the failed save.
//
// Setup and run (from trimmings/): the same scratch NVDA install as sr-nvda-card.mjs,
//   node scripts/sr-nvda-admin.mjs [staging|production]   (default staging)
// Exit code 1 if a required check fails. Full timeline: %TEMP%\trimmings-sr-admin.json
import { execFileSync, spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";

const ROOT = join(import.meta.dirname, "..");
const TOOLS = process.env.SR_TOOLS || join(tmpdir(), "trimmings-sr");
process.env.GUIDEPUP_SCREEN_READERS_PATH ||= join(TOOLS, "screen-readers");
const PROFILE =
  process.env.SR_ADMIN_PROFILE || join(tmpdir(), "trimmings-sr-admin-profile");

// Dev store only. Never point this at a live store.
const STORE_ADMIN = "https://admin.shopify.com/store/trimmings-test";
const which = process.argv[2] || "staging";
if (!["staging", "production"].includes(which)) {
  console.error("Use: node scripts/sr-nvda-admin.mjs [staging|production]");
  process.exit(2);
}
const toml = readFileSync(
  join(
    ROOT,
    which === "staging" ? "shopify.app.staging.toml" : "shopify.app.toml",
  ),
  "utf8",
);
const CLIENT_ID = toml.match(/^client_id\s*=\s*"([^"]+)"/m)[1];
const APP_ORIGIN = new URL(toml.match(/^application_url\s*=\s*"([^"]+)"/m)[1])
  .origin;
const APP_ADMIN = `${STORE_ADMIN}/apps/${CLIENT_ID}`;

if (process.platform !== "win32") {
  console.error("NVDA runs on Windows only.");
  process.exit(2);
}
let guidepup, NVDAClient;
try {
  const req = createRequire(join(TOOLS, "package.json"));
  guidepup = req("@guidepup/guidepup");
  ({ NVDAClient } = req("@guidepup/guidepup/lib/windows/NVDA/NVDAClient.js"));
} catch {
  console.error(
    `@guidepup/guidepup not found in ${TOOLS}. See the setup steps in sr-nvda-card.mjs.`,
  );
  process.exit(2);
}
const { nvda } = guidepup;
const chromePath = [
  process.env.CHROME,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
].find((p) => p && existsSync(p));
if (!chromePath) {
  console.error("Chrome not found: set CHROME=/path/to/chrome.exe");
  process.exit(2);
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---- What NVDA says (every phrase, live regions included) -----------------------
const t0 = Date.now();
const timeline = [];
const emit = NVDAClient.prototype.emit;
NVDAClient.prototype.emit = function (event, ...args) {
  if (event === "speak")
    timeline.push({ t: Date.now() - t0, speak: String(args[0]) });
  return emit.call(this, event, ...args);
};

// ---- Chrome over the DevTools protocol: the admin page and the app's iframe -----
let chrome, port;
function connect(wsUrl) {
  const ws = new WebSocket(wsUrl);
  const pending = new Map();
  let id = 0;
  ws.addEventListener("message", (e) => {
    const m = JSON.parse(String(e.data));
    const r = m.id !== undefined && pending.get(m.id);
    if (r) (pending.delete(m.id), r(m));
  });
  const ready = new Promise((res, rej) => {
    ws.addEventListener("open", res, { once: true });
    ws.addEventListener("error", () => rej(new Error("CDP connect failed")), {
      once: true,
    });
  });
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const n = ++id;
      pending.set(n, resolve);
      ws.send(JSON.stringify({ id: n, method, params }));
      setTimeout(
        () =>
          pending.has(n) &&
          (pending.delete(n), reject(new Error(`timed out: ${method}`))),
        20000,
      );
    });
  const evaluate = async (expression) => {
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
  };
  return { ready, send, evaluate, close: () => ws.close() };
}
const targets = async () =>
  (await fetch(`http://127.0.0.1:${port}/json/list`)).json();

let top; // the admin page
async function startChrome() {
  mkdirSync(PROFILE, { recursive: true });
  chrome = spawn(
    chromePath,
    [
      "--no-first-run",
      "--no-default-browser-check",
      "--disable-extensions",
      "--force-renderer-accessibility",
      "--remote-debugging-port=0",
      "--window-position=0,0",
      "--window-size=1400,1100",
      `--user-data-dir=${PROFILE}`,
      APP_ADMIN,
    ],
    { stdio: "ignore" },
  );
  const portFile = join(PROFILE, "DevToolsActivePort");
  for (let i = 0; i < 150 && !port; i++) {
    await sleep(100);
    if (existsSync(portFile)) {
      const p = readFileSync(portFile, "utf8").split(/\r?\n/)[0].trim();
      // A stale file from an earlier run: only trust it once it answers.
      if (/^\d+$/.test(p))
        port = await fetch(`http://127.0.0.1:${p}/json/version`)
          .then(() => p)
          .catch(() => "");
    }
  }
  if (!port) throw new Error("Chrome did not start its DevTools server");
  const page = (await targets()).find((t) => t.type === "page");
  top = connect(page.webSocketDebuggerUrl);
  await top.ready;
}

// The app runs in a cross-origin iframe of the admin: its own DevTools target.
let app;
async function appFrame(path, timeoutMs = 60_000) {
  const until = Date.now() + timeoutMs;
  while (Date.now() < until) {
    if (chrome.exitCode !== null)
      throw new Error("the Chrome window was closed");
    // Chrome can briefly refuse while it starts or a sign-in page redirects.
    const list = await targets().catch(() => []);
    const t = list.find((x) => {
      if (x.type !== "iframe" || !x.url.startsWith(APP_ORIGIN)) return false;
      return new URL(x.url).pathname.replace(/\/$/, "") === path;
    });
    if (t) {
      app?.close();
      app = connect(t.webSocketDebuggerUrl);
      await app.ready;
      const ok = await app
        .evaluate(
          "document.readyState === 'complete' && !!document.querySelector('s-page')",
        )
        .catch(() => false);
      if (ok) return app;
    }
    await sleep(500);
  }
  throw new Error(`the app's ${path} page did not load in the admin`);
}

async function signedIn() {
  console.log(
    "\nWaiting for the app to load in the admin. If Chrome shows Shopify's sign-in page, sign in there (up to 15 minutes)...",
  );
  await appFrame("/app", 15 * 60_000);
  await sleep(3000);
}

// ---- The window in front (as sr-nvda-card.mjs: never type into another app) -----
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
    {
      encoding: "utf8",
    },
  ).trim();
}
const front = () => {
  const [pid, ...title] = win("front").split("|");
  return { mine: Number(pid) === chrome?.pid, title: title.join("|") };
};
async function guard() {
  // Keys only ever go to an app page on the dev store (the admin may show the app
  // under its handle rather than its client ID).
  const href = await top.evaluate("location.href");
  if (!href.startsWith(`${STORE_ADMIN}/apps/`))
    throw new Error(
      `the admin is not on an app page on trimmings-test (${href.split("?")[0]})`,
    );
  if (front().mine) return;
  win("activate");
  await sleep(2500);
  const now = front();
  if (!now.mine)
    throw new Error(
      `"${now.title}" is in front, not our Chrome window; stopped`,
    );
}

// ---- Steps and checks -----------------------------------------------------------
const steps = [];
const results = [];
const focusInfo = () =>
  app.evaluate(
    `(()=>{let a=document.activeElement;while(a&&a.shadowRoot&&a.shadowRoot.activeElement)a=a.shadowRoot.activeElement;return{tag:a?a.tagName.toLowerCase():"",text:a&&a!==document.body?(a.getAttribute("aria-label")||a.textContent||"").trim().replace(/\\s+/g," ").slice(0,90):""}})()`,
  );
async function step(name, action, settleMs = 1500) {
  await guard();
  const from = timeline.length;
  await action();
  await sleep(settleMs);
  const said = timeline
    .slice(from)
    .map((e) => e.speak)
    .filter(Boolean);
  const s = { name, said, focus: await focusInfo().catch(() => ({})) };
  steps.push(s);
  console.log(
    `\n▶ ${name}\n  NVDA: ${said.length ? said.map((x) => JSON.stringify(x)).join("\n        ") : "(nothing)"}\n  focus: <${s.focus.tag}> "${s.focus.text}"`,
  );
  return s;
}
const joined = (s) => s.said.join(" | ");
const key = (k) => () => nvda.press(k);
function expect(label, ok, detail, level = "must") {
  results.push({ label, ok: !!ok, detail, level });
  console.log(
    `  ${ok ? "PASS" : level === "must" ? "FAIL" : "NOTE"}  ${label}${detail ? `  (${detail})` : ""}`,
  );
}
// Clicks go through the admin page's own routing, as the app's links do.
async function openPage(path) {
  await top.evaluate(
    `location.href = ${JSON.stringify(`${APP_ADMIN}${path}`)}, true`,
  );
  await sleep(1500);
  await appFrame(path);
  await sleep(2500);
}
// Focus an element in the app (Polaris components focus their inner control).
const focusIn = (selectorJs) =>
  app.evaluate(
    `(()=>{const el=${selectorJs};if(!el)return false;el.focus();return true})()`,
  );
const headingsSpoken = (s) =>
  [...joined(s).matchAll(/heading\s*,?\s*level (\d)/gi)].map((m) =>
    Number(m[1]),
  );

async function setup() {
  await openPage("/app/setup");
  const h = await app.evaluate(
    "[...document.querySelectorAll('h1,h2,h3,h4')].map(e=>e.tagName+': '+e.textContent.trim())",
  );
  console.log("\nSetup headings in the app's DOM:", h);

  // 1. H through the headings, starting from the step heading.
  await focusIn("document.querySelector('h2.trm-steps__heading')");
  const first = await step(
    "Focus the step heading (as the app does on a step change)",
    async () => {},
    1500,
  );
  const hs = [first];
  for (let i = 0; i < 6; i++)
    hs.push(await step(`H (${i + 1})`, key("h"), 1200));
  const all = hs.flatMap(headingsSpoken);
  expect(
    "the step heading is read as heading level 2",
    /Pick what to suggest|Make it look right|Show it to shoppers/i.test(
      joined(first),
    ) && /level 2/i.test(joined(first)),
    joined(first),
  );
  let inOrder = true;
  for (let i = 1; i < all.length; i++)
    if (all[i] > all[i - 1] + 1) inOrder = false;
  expect(
    "H moves through headings whose levels never skip",
    all.length >= 2 && inOrder,
    `levels: ${all.join(", ")}`,
  );

  // 2. A save with the Heading field empty.
  await focusIn(
    "[...document.querySelectorAll('s-button')].find(b=>/^Next: Style/.test(b.textContent.trim()))",
  );
  await step("Enter on Next: Style", key("Enter"), 2500);
  const original = await app.evaluate(
    "document.querySelector('s-text-field[label=\"Heading\"]')?.value ?? null",
  );
  if (original === null) throw new Error("no Heading field on the Style step");
  await focusIn("document.querySelector('s-text-field[label=\"Heading\"]')");
  await step("Focus the Heading field", async () => {}, 1500);
  await step(
    "Ctrl+A, Delete (empty the field)",
    async () => {
      await nvda.press("Control+a");
      await nvda.press("Delete");
    },
    1500,
  );
  await focusIn(
    "[...document.querySelectorAll('s-button')].find(b=>/^Next: Go live/.test(b.textContent.trim()))",
  );
  await step("Enter on Next: Go live", key("Enter"), 2500);
  // Never "Go live": only a plain save, which fails on the empty heading.
  const saveName = await app.evaluate(
    "([...document.querySelectorAll('s-button')].map(b=>b.textContent.trim()).find(t=>t==='Save'||t==='Save without going live'))||null",
  );
  if (!saveName) throw new Error("no Save button on the Go live step");
  await focusIn(
    `[...document.querySelectorAll('s-button')].find(b=>b.textContent.trim()===${JSON.stringify(saveName)})`,
  );
  const saved = await step(
    `Enter on ${saveName} (Heading empty)`,
    key("Enter"),
    4000,
  );
  const inSummary = await app.evaluate(
    "(()=>{const b=[...document.querySelectorAll('s-banner')].find(x=>/Some settings need fixing/.test(x.getAttribute('heading')||''));return !!b && !!b.parentElement && b.parentElement.contains(document.activeElement)})()",
  );
  expect("focus moves to the error summary", inSummary, saved.focus.text);
  expect(
    "NVDA reads the error summary",
    /Some settings need fixing/i.test(joined(saved)),
    joined(saved),
  );
  await focusIn(
    "[...document.querySelectorAll('s-button')].find(b=>/^Go to Style/.test(b.textContent.trim()))",
  );
  const goBtn = await step(
    "Focus the Go to Style button",
    async () => {},
    1500,
  );
  expect(
    "the Go to Style button is read as a button",
    /Go to Style.*button/i.test(joined(goBtn)),
    joined(goBtn),
  );
  const went = await step("Enter on Go to Style", key("Enter"), 2500);
  expect(
    "Go to Style opens the Style step and NVDA reads its heading",
    /Make it look right/i.test(joined(went)) &&
      /Make it look right/i.test(went.focus.text),
    `${joined(went)} | focus "${went.focus.text}"`,
  );

  // Put the heading back so nothing is left changed (no save happened).
  await focusIn("document.querySelector('s-text-field[label=\"Heading\"]')");
  await sleep(500);
  await guard();
  await app.send("Input.insertText", { text: original });
  await sleep(1500);
  const back = await app.evaluate(
    "document.querySelector('s-text-field[label=\"Heading\"]')?.value",
  );
  expect(
    "the Heading field is back to its saved value",
    back === original,
    JSON.stringify(back),
    "note",
  );
}

async function home() {
  await openPage("/app");
  const hasChart = await app.evaluate(
    "!!document.querySelector('.trm-chart__plot')",
  );
  if (!hasChart) {
    const empty = await app.evaluate(
      "[...document.querySelectorAll('h3')].map(h=>h.textContent.trim()).find(t=>/^No sales from the card/.test(t))||''",
    );
    console.log(
      `\nHome has no card sales yet, so there is no chart to check ("${empty}").`,
    );
    await focusIn(
      "(()=>{const e=[...document.querySelectorAll('h3')].find(h=>/^No sales from the card/.test(h.textContent));if(e)e.tabIndex=-1;return e})()",
    );
    const s = await step("Focus the empty-state heading", async () => {}, 1500);
    expect(
      "the empty state is read as heading level 3",
      /level 3/i.test(joined(s)),
      joined(s),
    );
    expect(
      "chart: arrows and table toggle",
      false,
      "not checked: no card sales on this store yet",
      "note",
    );
    return;
  }
  await focusIn("document.querySelector('.trm-chart__slot[tabindex=\"0\"]')");
  const first = await step(
    "Focus the chart's bar (its one Tab stop)",
    async () => {},
    1500,
  );
  expect(
    "the bar is read with its sales, date and orders",
    /\d.*,.*,/.test(joined(first)),
    joined(first),
  );
  const left = await step("Left arrow", key("ArrowLeft"), 1500);
  expect(
    "Left arrow moves to the previous bar and reads it",
    left.focus.text !== first.focus.text && joined(left).length > 0,
    `${joined(left)} | focus "${left.focus.text}"`,
  );
  const right = await step("Right arrow", key("ArrowRight"), 1500);
  expect(
    "Right arrow moves back and reads it",
    right.focus.text === first.focus.text,
    `${joined(right)} | focus "${right.focus.text}"`,
  );
  await focusIn(
    "[...document.querySelectorAll('s-button')].find(b=>/^Show as table/.test(b.textContent.trim()))",
  );
  await step("Focus Show as table", async () => {}, 1200);
  const toggled = await step("Enter on Show as table", key("Enter"), 2000);
  const table = await app.evaluate(
    "!!document.querySelector('.trm-chart s-table')",
  );
  expect("the table replaces the chart", table, "");
  expect(
    "focus stays on the toggle, now Show as chart",
    /Show as chart/i.test(toggled.focus.text),
    `focus "${toggled.focus.text}" | ${joined(toggled)}`,
  );
  await step("Enter on Show as chart (put it back)", key("Enter"), 1500);
}

// ---- Main -----------------------------------------------------------------------
if (
  /nvda\.exe/i.test(
    execFileSync("tasklist", ["/FI", "IMAGENAME eq nvda.exe"], {
      encoding: "utf8",
    }),
  )
) {
  console.error("NVDA is already running. Close it and run again.");
  process.exit(2);
}
let failedRun = false;
const stopAll = async () => {
  try {
    app?.close();
    top?.close();
  } catch {
    /* already closed */
  }
  if (chrome && chrome.exitCode === null) chrome.kill();
  await nvda.stop().catch(() => undefined); // not running: fine
};
process.once("SIGINT", () => stopAll().then(() => process.exit(130)));
try {
  console.log(
    `Admin NVDA check: ${which} app (${APP_ORIGIN}) on trimmings-test`,
  );
  await startChrome();
  await signedIn();
  await nvda.start({ capture: "all" });
  await setup();
  await home();
} catch (e) {
  failedRun = true;
  console.error("\nStopped:", e.message);
} finally {
  await stopAll();
}
const out = join(tmpdir(), "trimmings-sr-admin.json");
writeFileSync(out, JSON.stringify({ steps, results, timeline }, null, 2));
const must = results.filter((r) => r.level === "must");
const fails = must.filter((r) => !r.ok);
console.log(
  `\n${must.length - fails.length}/${must.length} required checks passed${failedRun ? " (run stopped early)" : ""}. Full log: ${out}`,
);
for (const r of results.filter((x) => !x.ok))
  console.log(
    `  ${r.level === "must" ? "FAIL" : "NOTE"} ${r.label}${r.detail ? ` (${r.detail})` : ""}`,
  );
process.exit(failedRun || fails.length ? 1 : 0);
