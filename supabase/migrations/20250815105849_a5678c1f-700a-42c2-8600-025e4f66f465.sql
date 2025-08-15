-- Add suspension functionality to profiles table
ALTER TABLE public.profiles 
ADD COLUMN is_suspended boolean NOT NULL DEFAULT false,
ADD COLUMN suspension_reason text,
ADD COLUMN suspended_at timestamp with time zone,
ADD COLUMN suspended_by uuid REFERENCES auth.users(id);

-- Update products RLS policy to hide products from suspended manufacturers/retailers
DROP POLICY IF EXISTS "Everyone can view active products" ON public.products;
CREATE POLICY "Everyone can view active products from non-suspended businesses" 
ON public.products 
FOR SELECT 
USING (
  is_active = true 
  AND NOT EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE profiles.id = products.manufacturer_id 
    AND profiles.is_suspended = true
  )
  AND NOT EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE profiles.id = products.retailer_id 
    AND profiles.is_suspended = true
  )
);

-- Update services RLS policy to hide services from suspended vendors
DROP POLICY IF EXISTS "Everyone can view active services" ON public.services;
CREATE POLICY "Everyone can view active services from non-suspended vendors" 
ON public.services 
FOR SELECT 
USING (
  is_active = true 
  AND NOT EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE profiles.id = services.vendor_id 
    AND profiles.is_suspended = true
  )
);

-- Create admin policy to manage business suspensions
CREATE POLICY "Admin can suspend/unsuspend businesses" 
ON public.profiles 
FOR UPDATE 
USING (
  EXISTS (
    SELECT 1 FROM public.profiles admin_profile
    WHERE admin_profile.id = auth.uid() 
    AND admin_profile.role = 'admin'::user_role
  )
);

-- Create function to handle business suspension
CREATE OR REPLACE FUNCTION public.suspend_business(
  target_user_id uuid,
  suspension_reason text DEFAULT NULL
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  -- Check if caller is admin
  IF NOT EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role = 'admin'::user_role
  ) THEN
    RAISE EXCEPTION 'Only admins can suspend businesses';
  END IF;
  
  -- Update business suspension status
  UPDATE public.profiles 
  SET 
    is_suspended = true,
    suspension_reason = suspend_business.suspension_reason,
    suspended_at = now(),
    suspended_by = auth.uid(),
    updated_at = now()
  WHERE id = target_user_id;
  
  RETURN TRUE;
END;
$$;

-- Create function to reinstate business
CREATE OR REPLACE FUNCTION public.reinstate_business(target_user_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  -- Check if caller is admin
  IF NOT EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role = 'admin'::user_role
  ) THEN
    RAISE EXCEPTION 'Only admins can reinstate businesses';
  END IF;
  
  -- Remove business suspension
  UPDATE public.profiles 
  SET 
    is_suspended = false,
    suspension_reason = NULL,
    suspended_at = NULL,
    suspended_by = NULL,
    updated_at = now()
  WHERE id = target_user_id;
  
  RETURN TRUE;
END;
$$;