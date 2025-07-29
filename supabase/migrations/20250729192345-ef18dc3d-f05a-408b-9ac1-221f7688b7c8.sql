-- CRITICAL FIX: Ensure onboarding_status NEVER defaults to 'approved'
-- Check current default and fix if needed

-- First, let's see what the current default is
-- If onboarding_status has 'approved' as default, we need to change it
ALTER TABLE public.profiles 
ALTER COLUMN onboarding_status 
SET DEFAULT 'pending'::onboarding_status;

-- CRITICAL: Ensure the handle_new_user function NEVER sets approved status
-- Update the function to explicitly set pending status for business users
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  user_role_val public.user_role;
  default_onboarding_status public.onboarding_status;
BEGIN
  -- Extract role from metadata
  user_role_val := COALESCE((NEW.raw_user_meta_data->>'role')::public.user_role, 'client'::public.user_role);
  
  -- CRITICAL SECURITY: Business users MUST start with 'pending' status
  -- Only clients get 'approved' by default since they don't need verification
  IF user_role_val IN ('vendor', 'retailer', 'manufacturer') THEN
    default_onboarding_status := 'pending'::public.onboarding_status;
  ELSE
    default_onboarding_status := 'approved'::public.onboarding_status;  -- Clients can be auto-approved
  END IF;
  
  -- Insert profile with correct onboarding status
  INSERT INTO public.profiles (
    id, 
    email, 
    full_name, 
    role, 
    business_name, 
    business_phone,
    onboarding_status
  )
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    user_role_val,
    NEW.raw_user_meta_data->>'business_name',
    NEW.raw_user_meta_data->>'business_phone',
    default_onboarding_status  -- EXPLICIT status assignment
  )
  ON CONFLICT (id) DO UPDATE SET
    email = NEW.email,
    full_name = COALESCE(NEW.raw_user_meta_data->>'full_name', profiles.full_name),
    role = user_role_val,
    business_name = COALESCE(NEW.raw_user_meta_data->>'business_name', profiles.business_name),
    business_phone = COALESCE(NEW.raw_user_meta_data->>'business_phone', profiles.business_phone),
    onboarding_status = CASE 
      WHEN user_role_val IN ('vendor', 'retailer', 'manufacturer') THEN 'pending'::public.onboarding_status
      ELSE profiles.onboarding_status  -- Don't change existing client status
    END,
    updated_at = now();
    
  RETURN NEW;
END;
$function$;