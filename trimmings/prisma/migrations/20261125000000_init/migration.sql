-- Trimmings initial schema (Postgres 16+).
-- Run as the OWNER role (DATABASE_URL_UNPOOLED). The app connects at runtime as `app_rw`,
-- which is NOT the owner and has NOBYPASSRLS, so every tenant query is filtered by
-- app.current_shop (set per transaction in app/db.server.ts → withShop()).
--
-- One-time, before this migration, as an admin role (not done here because the
-- password must not live in git):
--   create role app_rw login password '...' nobypassrls;
-- On Neon, create this role with SQL. Console-created roles can bypass RLS.

-- Template session table (offline tokens). Not tenant-scoped by RLS: the Shopify
-- library looks sessions up by id/shop before a shop context exists.
CREATE TABLE "Session" (
    "id" TEXT NOT NULL,
    "shop" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "isOnline" BOOLEAN NOT NULL DEFAULT false,
    "scope" TEXT,
    "expires" TIMESTAMP(3),
    "accessToken" TEXT NOT NULL,
    "userId" BIGINT,
    "firstName" TEXT,
    "lastName" TEXT,
    "email" TEXT,
    "accountOwner" BOOLEAN NOT NULL DEFAULT false,
    "locale" TEXT,
    "collaborator" BOOLEAN DEFAULT false,
    "emailVerified" BOOLEAN DEFAULT false,
    "refreshToken" TEXT,
    "refreshTokenExpires" TIMESTAMP(3),
    CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "shops" (
    "shop_id" BIGINT NOT NULL,
    "domain" TEXT NOT NULL,
    "currency" CHAR(3) NOT NULL,
    "taxes_included" BOOLEAN NOT NULL DEFAULT true,
    "offer_id" TEXT NOT NULL,
    "config_version" INTEGER NOT NULL DEFAULT 0,
    "status" TEXT NOT NULL DEFAULT 'active' CHECK ("status" IN ('active', 'uninstalled')),
    "installed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "uninstalled_at" TIMESTAMP(3),
    CONSTRAINT "shops_pkey" PRIMARY KEY ("shop_id")
);
CREATE UNIQUE INDEX "shops_domain_key" ON "shops"("domain");

CREATE TABLE "webhook_inbox" (
    "webhook_id" TEXT NOT NULL,
    "shop_id" BIGINT NOT NULL,
    "topic" TEXT NOT NULL,
    "resource_id" BIGINT,
    "received_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "processed_at" TIMESTAMP(3),
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "last_error" TEXT,
    CONSTRAINT "webhook_inbox_pkey" PRIMARY KEY ("webhook_id")
);
CREATE INDEX "webhook_inbox_shop_id_received_at_idx" ON "webhook_inbox"("shop_id", "received_at");

CREATE TABLE "upsell_orders" (
    "shop_id" BIGINT NOT NULL,
    "order_id" BIGINT NOT NULL,
    "order_name" TEXT NOT NULL,
    "offer_id" TEXT NOT NULL,
    "currency" CHAR(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL,
    "paid_at" TIMESTAMP(3),
    "cancelled_at" TIMESTAMP(3),
    "gross_minor" BIGINT NOT NULL,
    "refunded_minor" BIGINT NOT NULL DEFAULT 0,
    "lines" JSONB NOT NULL,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "upsell_orders_pkey" PRIMARY KEY ("shop_id", "order_id"),
    CONSTRAINT "upsell_orders_shop_id_fkey" FOREIGN KEY ("shop_id") REFERENCES "shops"("shop_id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "upsell_orders_shop_id_paid_at_idx" ON "upsell_orders"("shop_id", "paid_at" DESC);

CREATE TABLE "config_audit" (
    "shop_id" BIGINT NOT NULL,
    "version" INTEGER NOT NULL,
    "changed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "staff_user_id" BIGINT,
    "config" JSONB NOT NULL,
    CONSTRAINT "config_audit_pkey" PRIMARY KEY ("shop_id", "version"),
    CONSTRAINT "config_audit_shop_id_fkey" FOREIGN KEY ("shop_id") REFERENCES "shops"("shop_id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE "gdpr_requests" (
    "webhook_id" TEXT NOT NULL,
    "shop_id" BIGINT NOT NULL,
    "topic" TEXT NOT NULL,
    "received_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completed_at" TIMESTAMP(3),
    CONSTRAINT "gdpr_requests_pkey" PRIMARY KEY ("webhook_id")
);

-- ── Tenant isolation ─────────────────────────────────────────────────────────
-- Unset context → NULL → every policy is false → zero rows (fail closed).
CREATE FUNCTION app_current_shop() RETURNS bigint
  LANGUAGE sql STABLE AS
$$ SELECT nullif(current_setting('app.current_shop', true), '')::bigint $$;

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['shops','webhook_inbox','upsell_orders','config_audit','gdpr_requests'] LOOP
    -- Enabled, NOT forced: the owner role (migrations and the two SECURITY DEFINER
    -- lookups below) bypasses RLS; app_rw, which is not the owner, never does.
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format($p$CREATE POLICY tenant_isolation ON %I
                      USING (shop_id = app_current_shop())
                      WITH CHECK (shop_id = app_current_shop())$p$, t);
  END LOOP;
END $$;

-- The only cross-tenant lookup: domain → id, used before a shop context exists.
-- SECURITY DEFINER runs as the owner; it returns an id only.
CREATE FUNCTION resolve_shop(p_domain text) RETURNS bigint
  LANGUAGE sql SECURITY DEFINER SET search_path = public STABLE AS
$$ SELECT shop_id FROM shops WHERE domain = p_domain $$;

-- Grants for the runtime role, if it exists (skipped on a fresh local DB without it).
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'app_rw') THEN
    GRANT SELECT, INSERT, UPDATE, DELETE ON "Session", shops, webhook_inbox, upsell_orders, config_audit, gdpr_requests TO app_rw;
    GRANT EXECUTE ON FUNCTION app_current_shop(), resolve_shop(text) TO app_rw;
    REVOKE EXECUTE ON FUNCTION resolve_shop(text) FROM PUBLIC;
    GRANT EXECUTE ON FUNCTION resolve_shop(text) TO app_rw;
  END IF;
END $$;
