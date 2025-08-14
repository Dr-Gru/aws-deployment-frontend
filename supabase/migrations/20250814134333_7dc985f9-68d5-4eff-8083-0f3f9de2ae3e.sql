-- Fix guest checkout RLS policy for orders
-- Allow guest orders (user_id can be null) but authenticated users must own their orders
DROP POLICY IF EXISTS "Users can create orders" ON public.orders;
CREATE POLICY "Users can create orders" ON public.orders
  FOR INSERT
  WITH CHECK (
    -- Allow guest checkout (no user_id required)
    (user_id IS NULL) OR 
    -- Allow authenticated users to create orders for themselves
    (auth.uid() IS NOT NULL AND user_id = auth.uid())
  );

-- Ensure guest orders can be viewed by the system for tracking
DROP POLICY IF EXISTS "Users can view their own orders" ON public.orders;
CREATE POLICY "Users can view their own orders" ON public.orders
  FOR SELECT
  USING (
    -- Authenticated users can see their own orders
    (user_id = auth.uid()) OR
    -- Admin can see all orders
    (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'::public.user_role))
  );

-- Create a global currency setting in CMS
INSERT INTO public.cms_settings (setting_key, setting_value, setting_type, description, is_active)
VALUES (
  'global_currency',
  'USD',
  'string',
  'Default currency for the entire platform',
  true
)
ON CONFLICT (setting_key) DO UPDATE SET
  setting_value = EXCLUDED.setting_value,
  updated_at = now();