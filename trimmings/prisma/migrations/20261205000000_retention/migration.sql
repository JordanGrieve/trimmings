-- The daily retention sweep deletes shops whose uninstall is more than p_days old:
-- their shop/redact (sent 48 hours after an uninstall) never came, or failed. It
-- needs that list before any shop context exists, so, like active_shops(), this is
-- SECURITY DEFINER (runs as the owner) and returns only id + domain.
CREATE FUNCTION uninstalled_shops(p_days integer) RETURNS TABLE (shop_id bigint, domain text)
  LANGUAGE sql SECURITY DEFINER SET search_path = public STABLE AS
$$ SELECT shop_id, domain FROM shops
   WHERE status = 'uninstalled'
     AND uninstalled_at < now() - make_interval(days => p_days)
   ORDER BY shop_id $$;

REVOKE EXECUTE ON FUNCTION uninstalled_shops(integer) FROM PUBLIC;
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'app_rw') THEN
    GRANT EXECUTE ON FUNCTION uninstalled_shops(integer) TO app_rw;
  END IF;
END $$;
