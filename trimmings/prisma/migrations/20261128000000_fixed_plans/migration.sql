-- Fixed monthly plans replace usage billing (2026-11-28).
-- plan: free | basic | grow | advanced (mirrors the active Shopify subscription).
-- limit_paused: the Free plan's monthly order limit switched the card off (as
-- opposed to the merchant pausing it), so it can switch back on by itself.
-- The usage-billing tables (billing_cycles, usage_ledger, usage_charges, fx_rates)
-- are no longer written; they're kept for now rather than dropped.
ALTER TABLE shops ADD COLUMN plan text NOT NULL DEFAULT 'free';
ALTER TABLE shops ADD COLUMN limit_paused boolean NOT NULL DEFAULT false;
