-- Cron jobs need the list of active shops before any shop context exists.
-- SECURITY DEFINER (runs as owner) and returns only id + domain.
CREATE FUNCTION active_shops() RETURNS TABLE (shop_id bigint, domain text)
  LANGUAGE sql SECURITY DEFINER SET search_path = public STABLE AS
$$ SELECT shop_id, domain FROM shops WHERE status = 'active' ORDER BY shop_id $$;

REVOKE EXECUTE ON FUNCTION active_shops() FROM PUBLIC;
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'app_rw') THEN
    GRANT EXECUTE ON FUNCTION active_shops() TO app_rw;
  END IF;
END $$;
