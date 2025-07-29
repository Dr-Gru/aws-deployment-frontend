-- Create a test trigger to debug why the main trigger isn't firing
CREATE OR REPLACE FUNCTION public.test_auth_trigger()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $function$
BEGIN
  RAISE NOTICE 'TEST TRIGGER: New user created with id % and email %', NEW.id, NEW.email;
  RAISE NOTICE 'TEST TRIGGER: User confirmation status: %', NEW.email_confirmed_at;
  RAISE NOTICE 'TEST TRIGGER: User metadata: %', NEW.raw_user_meta_data;
  RETURN NEW;
END;
$function$;

-- Create test trigger to see if ANY triggers fire on auth.users
CREATE TRIGGER test_auth_trigger
  AFTER INSERT ON auth.users
  FOR EACH ROW 
  EXECUTE FUNCTION public.test_auth_trigger();

-- Check that both triggers exist
SELECT trigger_name, event_object_table, action_statement 
FROM information_schema.triggers 
WHERE trigger_schema = 'public' OR event_object_schema = 'auth';