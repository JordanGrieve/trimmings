-- Usage billing: first $150 of upsell sales per 30-day cycle free, then 1.5%, cap $79.

ALTER TABLE "shops"
  ADD COLUMN "subscription_line_item_id" TEXT,
  ADD COLUMN "period_end" TIMESTAMP(3),
  ADD COLUMN "billing_test" BOOLEAN NOT NULL DEFAULT true;

-- One row per shop per cycle: running net upsell sales and fees already sent.
CREATE TABLE "billing_cycles" (
  "shop_id" BIGINT NOT NULL,
  "cycle_start" TIMESTAMP(3) NOT NULL,
  "cycle_end" TIMESTAMP(3) NOT NULL,
  "net_sales_usd_cents" BIGINT NOT NULL DEFAULT 0,
  "fees_sent_cents" BIGINT NOT NULL DEFAULT 0,
  CONSTRAINT "billing_cycles_pkey" PRIMARY KEY ("shop_id", "cycle_start"),
  CONSTRAINT "billing_cycles_shop_id_fkey" FOREIGN KEY ("shop_id") REFERENCES "shops"("shop_id") ON DELETE CASCADE
);

-- Append-only audit of every change to an order's billable upsell sales.
-- Sum of sales_delta_usd_cents per order = what that order currently counts for.
CREATE TABLE "usage_ledger" (
  "shop_id" BIGINT NOT NULL,
  "ledger_id" BIGSERIAL NOT NULL,
  "order_id" BIGINT NOT NULL,
  "cycle_start" TIMESTAMP(3) NOT NULL,
  "currency" CHAR(3) NOT NULL,
  "amount_delta_minor" BIGINT NOT NULL,
  "usd_per_unit" DOUBLE PRECISION NOT NULL,
  "sales_delta_usd_cents" BIGINT NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "usage_ledger_pkey" PRIMARY KEY ("shop_id", "ledger_id"),
  CONSTRAINT "usage_ledger_shop_id_fkey" FOREIGN KEY ("shop_id") REFERENCES "shops"("shop_id") ON DELETE CASCADE
);
CREATE INDEX "usage_ledger_shop_id_order_id_idx" ON "usage_ledger"("shop_id", "order_id");

-- Every usage charge sent to Shopify. The idempotency key makes retries safe.
CREATE TABLE "usage_charges" (
  "shop_id" BIGINT NOT NULL,
  "idempotency_key" TEXT NOT NULL,
  "cycle_start" TIMESTAMP(3) NOT NULL,
  "fee_cents" BIGINT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'pending' CHECK ("status" IN ('pending', 'sent', 'failed')),
  "error" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "sent_at" TIMESTAMP(3),
  CONSTRAINT "usage_charges_pkey" PRIMARY KEY ("idempotency_key"),
  CONSTRAINT "usage_charges_shop_id_fkey" FOREIGN KEY ("shop_id") REFERENCES "shops"("shop_id") ON DELETE CASCADE
);

-- Global reference data (no tenant column, no RLS). USD per one unit of currency.
CREATE TABLE "fx_rates" (
  "rate_date" DATE NOT NULL,
  "currency" CHAR(3) NOT NULL,
  "usd_per_unit" DOUBLE PRECISION NOT NULL,
  CONSTRAINT "fx_rates_pkey" PRIMARY KEY ("rate_date", "currency")
);

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['billing_cycles','usage_ledger','usage_charges'] LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format($p$CREATE POLICY tenant_isolation ON %I
                      USING (shop_id = app_current_shop())
                      WITH CHECK (shop_id = app_current_shop())$p$, t);
  END LOOP;
END $$;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'app_rw') THEN
    GRANT SELECT, INSERT, UPDATE ON billing_cycles TO app_rw;
    -- Ledger is append-only for the app.
    GRANT SELECT, INSERT ON usage_ledger TO app_rw;
    GRANT USAGE ON SEQUENCE usage_ledger_ledger_id_seq TO app_rw;
    GRANT SELECT, INSERT, UPDATE ON usage_charges TO app_rw;
    GRANT SELECT, INSERT, UPDATE ON fx_rates TO app_rw;
  END IF;
END $$;
