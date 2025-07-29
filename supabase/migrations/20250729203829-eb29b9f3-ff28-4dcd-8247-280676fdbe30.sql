-- Strengthen the trigger to prevent ANY auto-approval during login
-- This ensures business accounts cannot be auto-approved under any circumstances

CREATE OR REPLACE FUNCTION prevent_business_auto_approval()
RETURNS trigger AS $$
BEGIN
  -- Prevent business accounts from being updated to approved status unless by admin
  IF NEW.role IN ('vendor', 'retailer', 'manufacturer') 
     AND NEW.onboarding_status = 'approved' 
     AND (OLD.onboarding_status IS NULL OR OLD.onboarding_status != 'approved') THEN
    
    -- Check if this is being called by an admin or through the official approval function
    IF NOT EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() AND role = 'admin'
    ) THEN
      RAISE WARNING 'SECURITY: Business account % attempted auto-approval during login/update, blocking', NEW.email;
      NEW.onboarding_status = COALESCE(OLD.onboarding_status, 'pending');
      NEW.is_verified = false;
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Also create a function to log suspicious approval attempts
CREATE OR REPLACE FUNCTION log_approval_attempt()
RETURNS trigger AS $$
BEGIN
  -- Log any attempts to change onboarding_status for business users
  IF NEW.role IN ('vendor', 'retailer', 'manufacturer') 
     AND NEW.onboarding_status IS DISTINCT FROM OLD.onboarding_status THEN
    
    RAISE NOTICE 'AUDIT: User % onboarding_status changed from % to % by user % at %', 
      NEW.email, 
      OLD.onboarding_status, 
      NEW.onboarding_status, 
      auth.uid(),
      now();
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Apply the logging trigger
DROP TRIGGER IF EXISTS log_approval_attempt_trigger ON public.profiles;
CREATE TRIGGER log_approval_attempt_trigger
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION log_approval_attempt();