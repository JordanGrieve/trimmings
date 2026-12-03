// Dev helper: run Admin GraphQL as the installed app on a shop, from the terminal.
// Decrypts the stored offline token in memory (never printed).
// Usage: node --env-file=.env scripts/admin.mjs <shop.myshopify.com> '<graphql>' ['<variables json>']
import { createDecipheriv } from "node:crypto";
import pg from "pg";

const [shop, query, vars] = process.argv.slice(2);
const keys = new Map(
  process.env.TOKEN_KEYS.split(",").map((p) => {
    const [id, b] = p.trim().split(":");
    return [id, Buffer.from(b, "base64")];
  }),
);
const db = new pg.Client({
  connectionString: process.env.DATABASE_URL_UNPOOLED,
});
await db.connect();
const { rows } = await db.query(
  `select "accessToken" from "Session" where shop = $1 and "isOnline" = false`,
  [shop],
);
await db.end();
if (!rows.length) throw new Error("No offline session for " + shop);
const [, id, iv, tag, ct] = rows[0].accessToken.split(":");
const d = createDecipheriv(
  "aes-256-gcm",
  keys.get(id),
  Buffer.from(iv, "base64"),
);
d.setAAD(Buffer.from(`${shop}|access`));
d.setAuthTag(Buffer.from(tag, "base64"));
const token = Buffer.concat([
  d.update(Buffer.from(ct, "base64")),
  d.final(),
]).toString();
const res = await fetch(`https://${shop}/admin/api/2026-10/graphql.json`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "X-Shopify-Access-Token": token,
  },
  body: JSON.stringify({
    query,
    variables: vars ? JSON.parse(vars) : undefined,
  }),
});
console.log(JSON.stringify(await res.json(), null, 1));
