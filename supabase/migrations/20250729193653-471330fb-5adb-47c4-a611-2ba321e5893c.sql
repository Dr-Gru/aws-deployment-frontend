-- Remove test trigger since we don't need it
DROP TRIGGER IF EXISTS test_trigger_on_users ON auth.users;
DROP FUNCTION IF EXISTS public.test_user_trigger();