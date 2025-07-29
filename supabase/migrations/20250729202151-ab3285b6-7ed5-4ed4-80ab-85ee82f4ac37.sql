-- Recreate the trigger that was missing
CREATE TRIGGER create_user_profile_on_signup
  AFTER INSERT ON auth.users
  FOR EACH ROW 
  EXECUTE FUNCTION public.create_user_profile();

-- Verify trigger is now enabled
SELECT tgname, tgenabled FROM pg_trigger WHERE tgname = 'create_user_profile_on_signup';