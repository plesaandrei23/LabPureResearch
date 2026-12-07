-- Delivery method: courier to address (default, existing orders) or Sameday easybox locker.
-- For easybox orders shipping_address holds "Easybox: <name> — <address>" and
-- shipping_city/county/postal come from the locker.
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS delivery_method text NOT NULL DEFAULT 'curier',
  ADD COLUMN IF NOT EXISTS easybox_locker_id text;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'orders_delivery_method') THEN
    ALTER TABLE public.orders ADD CONSTRAINT orders_delivery_method
      CHECK (delivery_method IN ('curier', 'easybox'));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'orders_easybox_locker_id_len') THEN
    ALTER TABLE public.orders ADD CONSTRAINT orders_easybox_locker_id_len
      CHECK (easybox_locker_id IS NULL OR char_length(easybox_locker_id) <= 32);
  END IF;
END $$;
