-- Create profiles for users that don't have them (to fix existing gap)
-- This will also test if our trigger works for new users
INSERT INTO public.profiles (id, email, role, onboarding_status)
SELECT 
  u.id,
  u.email,
  COALESCE(u.raw_user_meta_data->>'role', 'client')::user_role as role,
  CASE 
    WHEN COALESCE(u.raw_user_meta_data->>'role', 'client')::user_role IN ('vendor', 'retailer', 'manufacturer') 
    THEN 'pending'::onboarding_status
    ELSE 'approved'::onboarding_status
  END as onboarding_status
FROM auth.users u
LEFT JOIN public.profiles p ON u.id = p.id
WHERE p.id IS NULL;

-- Verify all users now have profiles
SELECT COUNT(*) as users_without_profiles_after_fix
FROM auth.users u
LEFT JOIN public.profiles p ON u.id = p.id
WHERE p.id IS NULL;