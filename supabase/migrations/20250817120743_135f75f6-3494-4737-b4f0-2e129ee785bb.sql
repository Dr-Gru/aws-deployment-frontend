-- Step 2: Currency System Setup
-- Ensure default currency setting exists in CMS
INSERT INTO public.cms_settings (setting_key, setting_value, setting_type, description, is_active)
VALUES 
  ('default_currency', 'USD', 'string', 'Default currency for the platform', true),
  ('supported_currencies', '["USD","EUR","GBP","KES","NGN"]', 'json', 'List of supported currencies', true)
ON CONFLICT (setting_key) DO UPDATE SET
  setting_value = EXCLUDED.setting_value,
  description = EXCLUDED.description,
  updated_at = now();

-- Backfill existing currency columns where null
UPDATE public.orders SET currency = 'USD' WHERE currency IS NULL;
UPDATE public.order_items SET currency = 'USD' WHERE currency IS NULL;
UPDATE public.products SET currency = 'USD' WHERE currency IS NULL;
UPDATE public.services SET currency = 'USD' WHERE currency IS NULL;
UPDATE public.appointments SET currency = 'USD' WHERE currency IS NULL;
UPDATE public.retailer_manufacturer_orders SET currency = 'USD' WHERE currency IS NULL;
UPDATE public.commissions SET currency = 'USD' WHERE currency IS NULL;