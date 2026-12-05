// Release-age audit (ENGINEERING.md §8): lists every package in package-lock.json that
// was published less than MIN_DAYS ago, and each direct dependency that has a newer
// version inside the 6-week to 3-month window. Reads publish dates from the public npm
// registry; sends nothing about this project.
// Usage (from trimmings/): node scripts/dependency-age.mjs [minDays=42]
import { readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(import.meta.dirname, "..");
const MIN_DAYS = Number(process.argv[2] ?? 42);
const MAX_DAYS = 92;
const DAY = 86_400_000;
const now = Date.now();

const lock = JSON.parse(readFileSync(join(ROOT, "package-lock.json"), "utf8"));
const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
const direct = new Set(
  Object.keys({ ...pkg.dependencies, ...pkg.devDependencies }),
);

const entries = [];
for (const [path, p] of Object.entries(lock.packages)) {
  if (!path || !p.version || p.link) continue;
  const name =
    p.name ??
    path.slice(path.lastIndexOf("node_modules/") + "node_modules/".length);
  entries.push({ path, name, version: p.version, dev: Boolean(p.dev) });
}

const names = [...new Set(entries.map((e) => e.name))];
const times = new Map();
let next = 0;
async function worker() {
  while (next < names.length) {
    const name = names[next++];
    const res = await fetch(
      `https://registry.npmjs.org/${name.replace("/", "%2f")}`,
    );
    if (!res.ok) throw new Error(`npm registry: ${res.status} for ${name}`);
    times.set(name, (await res.json()).time ?? {});
  }
}
await Promise.all(Array.from({ length: 16 }, worker));

const ageDays = (name, version) => {
  const t = times.get(name)?.[version];
  return t ? (now - Date.parse(t)) / DAY : null;
};
const parts = (v) => v.split(".").map(Number);
const newer = (a, b) => {
  const [x, y] = [parts(a), parts(b)];
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i];
  return false;
};

const young = entries
  .map((e) => ({ ...e, age: ageDays(e.name, e.version) }))
  .filter((e) => e.age !== null && e.age < MIN_DAYS)
  .sort((a, b) => a.age - b.age);
console.log(
  `${entries.length} locked packages; ${young.length} published under ${MIN_DAYS} days ago:`,
);
for (const e of young) {
  console.log(
    `  ${e.dev ? "dev " : "prod"} ${e.name}@${e.version}  ${e.age.toFixed(1)} days  (${e.path})`,
  );
}

console.log(
  `\nDirect dependencies with a newer version ${MIN_DAYS}–${MAX_DAYS} days old (same major):`,
);
let upgrades = 0;
for (const e of entries.filter(
  (x) => direct.has(x.name) && x.path === `node_modules/${x.name}`,
)) {
  const t = times.get(e.name) ?? {};
  const best = Object.keys(t)
    .filter((v) => /^\d+\.\d+\.\d+$/.test(v))
    .filter((v) => parts(v)[0] === parts(e.version)[0])
    .filter((v) => {
      const age = (now - Date.parse(t[v])) / DAY;
      return age >= MIN_DAYS && age <= MAX_DAYS;
    })
    .reduce((a, v) => (a && !newer(v, a) ? a : v), null);
  if (best && newer(best, e.version)) {
    upgrades++;
    console.log(
      `  ${e.name}: ${e.version} -> ${best} (${t[best].slice(0, 10)})`,
    );
  }
}
if (!upgrades) console.log("  none");
