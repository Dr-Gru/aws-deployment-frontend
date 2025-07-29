-- Disable the old triggers to avoid conflicts with the edge function
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP TRIGGER IF EXISTS test_auth_trigger ON auth.users;

-- Keep the functions for reference but they won't be auto-triggered
-- The edge function will now handle profile creation

-- Verify triggers are removed
SELECT trigger_name, event_object_table 
FROM information_schema.triggers 
WHERE event_object_schema = 'auth' AND event_object_table = 'users';