
-- 1) Revoke EXECUTE on SECURITY DEFINER trigger functions (only triggers should fire them)
REVOKE EXECUTE ON FUNCTION public.bump_product_sales() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.touch_updated_at() FROM PUBLIC, anon, authenticated;

-- 2) Replace permissive RLS INSERT policies with validated WITH CHECK expressions

-- orders: anonymous checkout allowed but require non-empty customer fields and positive total
DROP POLICY IF EXISTS "anyone can create orders" ON public.orders;
CREATE POLICY "anyone can create orders" ON public.orders
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    length(btrim(customer_name)) BETWEEN 1 AND 200
    AND length(btrim(customer_phone)) BETWEEN 3 AND 40
    AND length(btrim(customer_address)) BETWEEN 1 AND 500
    AND total >= 0
    AND total <= 1000000
    AND status = 'pending'
  );

-- order_items: must reference an order and have sane quantity/price
DROP POLICY IF EXISTS "anyone insert order items" ON public.order_items;
CREATE POLICY "anyone insert order items" ON public.order_items
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    order_id IS NOT NULL
    AND quantity > 0
    AND quantity <= 1000
    AND unit_price >= 0
    AND length(btrim(product_name)) BETWEEN 1 AND 300
  );

-- site_visits: require visitor_hash and bounded path/user_agent
DROP POLICY IF EXISTS "anyone log visit" ON public.site_visits;
CREATE POLICY "anyone log visit" ON public.site_visits
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    visitor_hash IS NOT NULL
    AND length(visitor_hash) BETWEEN 4 AND 128
    AND (path IS NULL OR length(path) <= 500)
    AND (user_agent IS NULL OR length(user_agent) <= 1000)
  );
