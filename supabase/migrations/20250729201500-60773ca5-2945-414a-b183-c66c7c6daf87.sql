-- Check if trigger exists and is enabled
SELECT tgname, tgenabled FROM pg_trigger WHERE tgname = 'create_user_profile_on_signup';

-- Create missing profiles for users without them
INSERT INTO public.profiles (
  id, 
  email, 
  full_name, 
  role, 
  business_name, 
  business_phone,
  onboarding_status
)
SELECT 
  u.id,
  u.email,
  u.raw_user_meta_data->>'full_name',
  COALESCE((u.raw_user_meta_data->>'role')::public.user_role, 'client'::public.user_role),
  u.raw_user_meta_data->>'business_name',
  u.raw_user_meta_data->>'business_phone',
  CASE 
    WHEN COALESCE((u.raw_user_meta_data->>'role')::public.user_role, 'client'::public.user_role) IN ('vendor', 'retailer', 'manufacturer') 
    THEN 'pending'::public.onboarding_status
    ELSE 'approved'::public.onboarding_status
  END
FROM auth.users u
LEFT JOIN public.profiles p ON u.id = p.id
WHERE p.id IS NULL AND u.email_confirmed_at IS NOT NULL
ON CONFLICT (id) DO NOTHING;

-- Verify the latest users now have profiles
SELECT p.email, p.role, p.onboarding_status, p.created_at
FROM public.profiles p
ORDER BY p.created_at DESC
LIMIT 5;