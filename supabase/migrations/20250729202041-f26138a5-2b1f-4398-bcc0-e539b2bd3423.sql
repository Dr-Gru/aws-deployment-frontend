-- Fix the user with wrong status
UPDATE public.profiles 
SET onboarding_status = 'pending'::onboarding_status
WHERE email = 'edge1@mail.com' AND role IN ('vendor', 'retailer', 'manufacturer');

-- Verify all recent business users have correct status
SELECT email, role, onboarding_status, is_verified, created_at
FROM public.profiles 
WHERE role IN ('vendor', 'retailer', 'manufacturer')
  AND created_at > '2025-07-29 20:00:00'
ORDER BY created_at DESC;