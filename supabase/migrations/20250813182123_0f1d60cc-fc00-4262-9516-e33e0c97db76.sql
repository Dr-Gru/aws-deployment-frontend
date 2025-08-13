-- Fix security vulnerabilities in RLS policies

-- Fix orders table - remove public access and ensure only users can see their own orders
DROP POLICY IF EXISTS "Everyone can view orders" ON public.orders;

-- The existing policies for orders are already secure:
-- "Users can view their own orders" - allows users to see only their orders
-- "Vendors can view orders for their products" - allows vendors to see orders containing their products
-- "Users can create orders" - secure creation
-- "System can update orders" - for system operations

-- Fix commission_transactions table - remove any overly permissive policies
-- Current policies are already secure, but let's ensure no public access exists
DROP POLICY IF EXISTS "Everyone can view commission_transactions" ON public.commission_transactions;

-- Fix payment_methods table - remove any public access
-- Current policies are already secure (users can only access their own payment methods)
DROP POLICY IF EXISTS "Everyone can view payment_methods" ON public.payment_methods;

-- Add additional security function to prevent unauthorized access
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role = 'admin'::public.user_role
  );
$$;

-- Ensure profiles table is secure - remove duplicate policy and keep only necessary ones
DROP POLICY IF EXISTS "Users can view profiles based on permissions" ON public.profiles;

-- Keep only the most restrictive policies for profiles
-- Users can only view their own profile, admins can view all profiles
CREATE POLICY "Profiles are private"
ON public.profiles
FOR SELECT
TO authenticated
USING (
  id = auth.uid() OR public.is_admin()
);

-- Ensure only users can update their own profiles
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
CREATE POLICY "Users can update own profile"
ON public.profiles
FOR UPDATE
TO authenticated
USING (id = auth.uid())
WITH CHECK (id = auth.uid());

-- Ensure only users can insert their own profiles
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile"
ON public.profiles
FOR INSERT
TO authenticated
WITH CHECK (id = auth.uid());

-- Fix search_path issues in existing functions
CREATE OR REPLACE FUNCTION public.generate_slug(input_text text)
RETURNS text
LANGUAGE plpgsql
IMMUTABLE
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  RETURN lower(regexp_replace(trim(input_text), '[^a-zA-Z0-9]+', '-', 'g'));
END;
$$;

CREATE OR REPLACE FUNCTION public.calculate_commission(user_role user_role, transaction_amount numeric)
RETURNS numeric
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

CREATE OR REPLACE FUNCTION public.get_commission_rate(user_role user_role)
RETURNS numeric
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

CREATE OR REPLACE FUNCTION public.generate_b2b_order_number()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  RETURN 'B2B-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' || LPAD(FLOOR(RANDOM() * 10000)::TEXT, 4, '0');
END;
$$;

CREATE OR REPLACE FUNCTION public.set_b2b_order_number()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NEW.order_number IS NULL OR NEW.order_number = '' THEN
    NEW.order_number := public.generate_b2b_order_number();
  END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_current_user_role()
RETURNS user_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;