-- Drop the old trigger and create a better one
DROP TRIGGER IF EXISTS create_user_profile_on_signup ON auth.users;

-- Create a better trigger function that handles both INSERT and UPDATE
CREATE OR REPLACE FUNCTION public.handle_auth_user_event()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  user_role_val public.user_role;
  default_onboarding_status public.onboarding_status;
BEGIN
  -- For INSERT: Create profile immediately regardless of confirmation status
  -- For UPDATE: Only proceed if email was just confirmed
  IF TG_OP = 'INSERT' THEN
    -- On INSERT, create profile immediately
    NULL; -- Continue processing
  ELSIF TG_OP = 'UPDATE' THEN
    -- On UPDATE, only create profile if email was just confirmed
    IF OLD.email_confirmed_at IS NULL AND NEW.email_confirmed_at IS NOT NULL THEN
      NULL; -- Continue processing  
    ELSE
      RETURN NEW; -- Skip if not a confirmation event
    END IF;
  END IF;
  
  -- Check if profile already exists
  IF EXISTS (SELECT 1 FROM public.profiles WHERE id = NEW.id) THEN
    RETURN NEW; -- Profile already exists, skip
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
  );
    
  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    -- Log error but don't block user creation
    RAISE WARNING 'Failed to create profile for user %: %', NEW.id, SQLERRM;
    RETURN NEW;
END;
$function$;

-- Create triggers for both INSERT and UPDATE events
CREATE TRIGGER handle_auth_user_insert
  AFTER INSERT ON auth.users
  FOR EACH ROW 
  EXECUTE FUNCTION public.handle_auth_user_event();

CREATE TRIGGER handle_auth_user_update
  AFTER UPDATE ON auth.users
  FOR EACH ROW 
  EXECUTE FUNCTION public.handle_auth_user_event();

-- Verify triggers are created
SELECT trigger_name, event_manipulation, event_object_table 
FROM information_schema.triggers 
WHERE trigger_name LIKE 'handle_auth_user%';