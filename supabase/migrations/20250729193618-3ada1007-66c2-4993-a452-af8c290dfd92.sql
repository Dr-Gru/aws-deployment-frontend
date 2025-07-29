-- Test if triggers work at all by creating a simple test function
CREATE OR REPLACE FUNCTION public.test_user_trigger()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $function$
BEGIN
  RAISE NOTICE 'TEST TRIGGER FIRED for user %', NEW.id;
  RETURN NEW;
END;
$function$;

-- Create a test trigger
CREATE TRIGGER test_trigger_on_users
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.test_user_trigger();

-- Also let's verify the current handle_new_user function is correct
SELECT pg_get_functiondef('public.handle_new_user'::regproc);