-- Fix the incorrectly approved nobiss1 account
UPDATE public.profiles 
SET onboarding_status = 'pending', 
    is_verified = false,
    updated_at = now()
WHERE email = 'nobiss1@mail.com' AND role IN ('vendor', 'retailer', 'manufacturer');

-- Check for any other incorrectly auto-approved business accounts
UPDATE public.profiles 
SET onboarding_status = 'pending', 
    is_verified = false,
    updated_at = now()
WHERE role IN ('vendor', 'retailer', 'manufacturer') 
  AND onboarding_status = 'approved' 
  AND created_at > '2025-07-29 20:00:00';

-- Add a constraint to prevent future auto-approvals of business accounts
-- This will help catch any logic errors
CREATE OR REPLACE FUNCTION prevent_business_auto_approval()
RETURNS trigger AS $$
BEGIN
  -- Prevent business accounts from being created with approved status
  IF NEW.role IN ('vendor', 'retailer', 'manufacturer') 
     AND NEW.onboarding_status = 'approved' 
     AND OLD.onboarding_status IS DISTINCT FROM 'approved' THEN
    RAISE WARNING 'Business account % attempted auto-approval, forcing to pending', NEW.email;
    NEW.onboarding_status = 'pending';
    NEW.is_verified = false;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply the trigger to prevent auto-approvals
DROP TRIGGER IF EXISTS prevent_business_auto_approval_trigger ON public.profiles;
CREATE TRIGGER prevent_business_auto_approval_trigger
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION prevent_business_auto_approval();