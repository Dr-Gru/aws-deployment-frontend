-- Test the trigger functionality by inserting debug logs
-- First, add more detailed logging to the handle_new_user function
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
  RAISE NOTICE 'TRIGGER FIRED: handle_new_user for user %', NEW.id;
  
  -- Extract role from metadata
  user_role_val := COALESCE((NEW.raw_user_meta_data->>'role')::public.user_role, 'client'::public.user_role);
  
  RAISE NOTICE 'TRIGGER: Extracted role % for user %', user_role_val, NEW.id;
  
  -- CRITICAL SECURITY: Business users MUST start with 'pending' status
  -- Only clients get 'approved' by default since they don't need verification
  IF user_role_val IN ('vendor', 'retailer', 'manufacturer') THEN
    default_onboarding_status := 'pending'::public.onboarding_status;
  ELSE
    default_onboarding_status := 'approved'::public.onboarding_status;  -- Clients can be auto-approved
  END IF;
  
  RAISE NOTICE 'TRIGGER: Setting onboarding_status to % for user % with role %', default_onboarding_status, NEW.id, user_role_val;
  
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
    default_onboarding_status
  );
  
  RAISE NOTICE 'TRIGGER: Profile created successfully for user % with status %', NEW.id, default_onboarding_status;
    
  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    RAISE NOTICE 'TRIGGER ERROR: % - %', SQLSTATE, SQLERRM;
    RETURN NEW;
END;
$function$;

-- Test trigger exists
SELECT tgname, tgenabled FROM pg_trigger WHERE tgname = 'on_auth_user_created';