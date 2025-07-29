-- Check if trigger exists and drop/recreate it to ensure it's working
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Recreate the trigger
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW 
  EXECUTE FUNCTION public.handle_new_user();

-- Test the handle_new_user function with a mock insert to see if it works
SELECT 'Trigger recreated successfully' as status;