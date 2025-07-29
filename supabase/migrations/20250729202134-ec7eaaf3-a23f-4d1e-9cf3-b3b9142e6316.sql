-- Check if trigger exists
SELECT tgname, tgenabled FROM pg_trigger WHERE tgname = 'create_user_profile_on_signup';

-- Ensure the trigger function exists and is working
SELECT routine_name FROM information_schema.routines 
WHERE routine_name = 'create_user_profile' AND routine_schema = 'public';

-- Test data: Show business users by status to verify filtering works
SELECT 
  onboarding_status,
  COUNT(*) as count,
  STRING_AGG(email, ', ') as users
FROM public.profiles 
WHERE role IN ('vendor', 'retailer', 'manufacturer')
GROUP BY onboarding_status
ORDER BY onboarding_status;