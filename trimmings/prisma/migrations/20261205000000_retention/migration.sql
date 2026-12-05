-- The daily retention sweep deletes shops whose uninstall is more than p_days old:
-- their shop/redact (sent 48 hours after an uninstall) never came, or failed. It
-- needs that list before any shop context exists, so, like active_shops(), this is
-- SECURITY DEFINER (runs as the owner) and returns only id + domain. p_days = 0 lists
-- every uninstalled shop (the inbox prune covers those too).
CREATE FUNCTION uninstalled_shops(p_days integer) RETURNS TABLE (shop_id bigint, domain text)
  LANGUAGE sql SECURITY DEFINER SET search_path = public, pg_temp STABLE AS
$$ SELECT shop_id, domain FROM shops
   WHERE status = 'uninstalled'
     AND uninstalled_at < now() - make_interval(days => GREATEST(p_days, 0))
   ORDER BY shop_id $$;

REVOKE EXECUTE ON FUNCTION uninstalled_shops(integer) FROM PUBLIC;
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'app_rw') THEN
    GRANT EXECUTE ON FUNCTION uninstalled_shops(integer) TO app_rw;
  END IF;
END $$;

-- A customers/data_request we must answer by hand: the orders it named that have card
-- sales, so a person knows what to send the store owner. Cleared when the request is
-- marked done, and when the shop is deleted (the request row itself outlives the shop).
ALTER TABLE gdpr_requests ADD COLUMN order_ids bigint[] NOT NULL DEFAULT '{}';
