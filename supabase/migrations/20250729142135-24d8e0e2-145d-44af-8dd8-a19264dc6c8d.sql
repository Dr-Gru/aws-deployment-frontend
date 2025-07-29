-- Fix function search path security issue
CREATE OR REPLACE FUNCTION update_user_onboarding_status(
    target_user_id UUID,
    new_status onboarding_status,
    admin_notes TEXT DEFAULT NULL,
    rejection_reason TEXT DEFAULT NULL
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    -- Check if caller is admin
    IF NOT EXISTS (
        SELECT 1 FROM public.profiles 
        WHERE id = auth.uid() AND role = 'admin'::public.user_role
    ) THEN
        RAISE EXCEPTION 'Only admins can update onboarding status';
    END IF;
    
    -- Update user's onboarding status
    UPDATE public.profiles 
    SET onboarding_status = new_status, updated_at = now()
    WHERE id = target_user_id;
    
    -- Insert review record
    INSERT INTO public.onboarding_reviews (user_id, admin_id, status, notes, rejection_reason)
    VALUES (target_user_id, auth.uid(), new_status, admin_notes, rejection_reason);
    
    RETURN TRUE;
END;
$$;