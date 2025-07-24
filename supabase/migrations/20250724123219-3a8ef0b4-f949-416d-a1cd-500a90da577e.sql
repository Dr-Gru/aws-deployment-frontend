-- Fix function search path security warnings by adding SET search_path = ''
CREATE OR REPLACE FUNCTION public.calculate_commission(
  user_role user_role,
  transaction_amount DECIMAL(10,2)
) RETURNS DECIMAL(10,2)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT 
    ROUND((transaction_amount * (commission_rate / 100.0)), 2)
  FROM public.commission_settings 
  WHERE role = user_role AND is_active = true
  LIMIT 1;
$$;

-- Fix function search path security warnings by adding SET search_path = ''
CREATE OR REPLACE FUNCTION public.get_commission_rate(user_role user_role)
RETURNS DECIMAL(5,2)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT commission_rate
  FROM public.commission_settings 
  WHERE role = user_role AND is_active = true
  LIMIT 1;
$$;