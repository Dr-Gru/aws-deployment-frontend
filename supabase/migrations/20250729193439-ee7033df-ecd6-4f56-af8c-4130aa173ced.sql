-- CRITICAL FIX: Remove role switching and use simpler approach
-- The issue is that role switching is causing permission errors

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
  
  -- DEBUGGING: Log what we're about to insert
  RAISE NOTICE 'Creating profile for user % with role % and status %', NEW.id, user_role_val, default_onboarding_status;
  
  -- Insert profile with correct onboarding status
  -- SECURITY DEFINER function should bypass RLS automatically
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
  );
  
  -- DEBUGGING: Verify what was actually inserted
  RAISE NOTICE 'Profile created with status: %', (SELECT onboarding_status FROM public.profiles WHERE id = NEW.id);
    
  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    -- Log any errors that occur
    RAISE NOTICE 'Error in handle_new_user: % - %', SQLSTATE, SQLERRM;
    -- Still return NEW to not block user creation
    RETURN NEW;
END;
$function$;