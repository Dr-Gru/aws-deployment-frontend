-- Create a trigger to log all updates to profiles table to track who's auto-approving
CREATE OR REPLACE FUNCTION public.log_profile_updates()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $function$
BEGIN
  -- Log any updates to onboarding_status
  IF OLD.onboarding_status IS DISTINCT FROM NEW.onboarding_status THEN
    RAISE NOTICE 'PROFILE UPDATE: User % onboarding_status changed from % to % at %', 
      NEW.id, OLD.onboarding_status, NEW.onboarding_status, now();
  END IF;
  
  RETURN NEW;
END;
$function$;

-- Create trigger to monitor profile updates
CREATE TRIGGER log_profile_updates_trigger
  AFTER UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.log_profile_updates();