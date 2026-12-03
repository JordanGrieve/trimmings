// Prisma CLI settings (Prisma 7 reads URLs from here, not from schema.prisma).
import { existsSync } from "node:fs";
import { defineConfig } from "prisma/config";

// Prisma 7 no longer reads .env itself. Locally, `npm run setup` / `npm run migrate`
// need the owner URL from it. Variables already set (Railway) are never overridden.
if (existsSync(".env")) process.loadEnvFile(".env");

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: {
    // The owner role, for deploy-time migrations only (`npm run migrate`). Not env()
    // from prisma/config: that throws when the variable is unset, and `prisma generate`
    // runs without database variables (Docker build, CI).
    url: process.env.DATABASE_URL_UNPOOLED ?? "",
  },
});
