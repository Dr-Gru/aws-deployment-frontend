-- Check if there's an issue with the trigger function logic
-- Let's see what the function is doing exactly
SELECT routine_definition 
FROM information_schema.routines 
WHERE routine_name = 'create_user_profile' AND routine_schema = 'public';

-- Let's also check recent auth.users to see email confirmation timing
SELECT id, email, created_at, email_confirmed_at, 
       CASE WHEN email_confirmed_at IS NOT NULL THEN 'confirmed' ELSE 'unconfirmed' END as status
FROM auth.users 
WHERE created_at > '2025-07-29 20:00:00'
ORDER BY created_at DESC;