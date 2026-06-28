
CREATE OR REPLACE FUNCTION public.bump_product_sales() RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.product_id IS NOT NULL THEN
    UPDATE public.products SET sales_count = sales_count + NEW.quantity WHERE id = NEW.product_id;
  END IF;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.bump_product_sales() FROM PUBLIC;
CREATE TRIGGER order_items_bump_sales AFTER INSERT ON public.order_items FOR EACH ROW EXECUTE FUNCTION public.bump_product_sales();
