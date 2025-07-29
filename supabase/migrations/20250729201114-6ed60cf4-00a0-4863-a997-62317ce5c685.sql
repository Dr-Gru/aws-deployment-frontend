-- Create a working trigger for user profile creation
CREATE OR REPLACE FUNCTION public.create_user_profile()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  user_role_val public.user_role;
  default_onboarding_status public.onboarding_status;
BEGIN
  -- Only create profile if email is confirmed
  IF NEW.email_confirmed_at IS NULL THEN
    RETURN NEW;
  END IF;
  
  -- Extract role from metadata
  user_role_val := COALESCE((NEW.raw_user_meta_data->>'role')::public.user_role, 'client'::public.user_role);
  
  -- CRITICAL: Business users MUST start with 'pending' status
  IF user_role_val IN ('vendor', 'retailer', 'manufacturer') THEN
    default_onboarding_status := 'pending'::public.onboarding_status;
  ELSE
    default_onboarding_status := 'approved'::public.onboarding_status;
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
    default_onboarding_status
  )
  ON CONFLICT (id) DO NOTHING; -- Avoid duplicates
    
  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    -- Don't block user creation if profile insertion fails
    RETURN NEW;
END;
$function$;

-- Create trigger for new user signups
CREATE TRIGGER create_user_profile_on_signup
  AFTER INSERT ON auth.users
  FOR EACH ROW 
  EXECUTE FUNCTION public.create_user_profile();

-- Fix existing business users with wrong status
UPDATE public.profiles 
SET onboarding_status = 'pending'::onboarding_status
WHERE role IN ('vendor', 'retailer', 'manufacturer') 
  AND onboarding_status = 'approved'
  AND created_at > '2025-07-29 19:00:00'; -- Only fix recent test users

-- Check results
SELECT role, onboarding_status, COUNT(*) 
FROM public.profiles 
WHERE role IN ('vendor', 'retailer', 'manufacturer')
GROUP BY role, onboarding_status
ORDER BY role, onboarding_status;