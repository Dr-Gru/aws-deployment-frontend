-- Create enum for onboarding status
CREATE TYPE onboarding_status AS ENUM ('pending', 'in_progress', 'submitted', 'approved', 'rejected', 'revision_requested');

-- Create enum for onboarding field types
CREATE TYPE onboarding_field_type AS ENUM ('text', 'textarea', 'select', 'file', 'email', 'phone', 'url', 'rich_text');

-- Add onboarding_status to profiles table
ALTER TABLE profiles ADD COLUMN onboarding_status onboarding_status DEFAULT 'pending';

-- Create onboarding_requirements table for admin configuration
CREATE TABLE public.onboarding_requirements (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    role user_role NOT NULL,
    label TEXT NOT NULL,
    field_type onboarding_field_type NOT NULL,
    is_mandatory BOOLEAN NOT NULL DEFAULT true,
    description TEXT,
    placeholder TEXT,
    select_options JSONB, -- For select field types
    position INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create onboarding_submissions table for user responses
CREATE TABLE public.onboarding_submissions (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    requirement_id UUID NOT NULL REFERENCES onboarding_requirements(id) ON DELETE CASCADE,
    value TEXT, -- For text/textarea/select values
    file_url TEXT, -- For file uploads
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE(user_id, requirement_id)
);

-- Create onboarding_reviews table for admin feedback
CREATE TABLE public.onboarding_reviews (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    admin_id UUID NOT NULL REFERENCES profiles(id),
    status onboarding_status NOT NULL,
    notes TEXT,
    rejection_reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.onboarding_requirements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.onboarding_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.onboarding_reviews ENABLE ROW LEVEL SECURITY;

-- RLS policies for onboarding_requirements
CREATE POLICY "Admin can manage onboarding requirements"
ON public.onboarding_requirements
FOR ALL
TO authenticated
USING (EXISTS (
    SELECT 1 FROM profiles 
    WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
));

CREATE POLICY "Users can view active requirements for their role"
ON public.onboarding_requirements
FOR SELECT
TO authenticated
USING (
    is_active = true AND 
    role = (SELECT profiles.role FROM profiles WHERE profiles.id = auth.uid())
);

-- RLS policies for onboarding_submissions
CREATE POLICY "Users can manage their own submissions"
ON public.onboarding_submissions
FOR ALL
TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "Admin can view all submissions"
ON public.onboarding_submissions
FOR SELECT
TO authenticated
USING (EXISTS (
    SELECT 1 FROM profiles 
    WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
));

-- RLS policies for onboarding_reviews
CREATE POLICY "Admin can manage onboarding reviews"
ON public.onboarding_reviews
FOR ALL
TO authenticated
USING (EXISTS (
    SELECT 1 FROM profiles 
    WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
));

CREATE POLICY "Users can view their own reviews"
ON public.onboarding_reviews
FOR SELECT
TO authenticated
USING (user_id = auth.uid());

-- Create function to update onboarding status
CREATE OR REPLACE FUNCTION update_user_onboarding_status(
    target_user_id UUID,
    new_status onboarding_status,
    admin_notes TEXT DEFAULT NULL,
    rejection_reason TEXT DEFAULT NULL
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    -- Check if caller is admin
    IF NOT EXISTS (
        SELECT 1 FROM profiles 
        WHERE id = auth.uid() AND role = 'admin'
    ) THEN
        RAISE EXCEPTION 'Only admins can update onboarding status';
    END IF;
    
    -- Update user's onboarding status
    UPDATE profiles 
    SET onboarding_status = new_status, updated_at = now()
    WHERE id = target_user_id;
    
    -- Insert review record
    INSERT INTO onboarding_reviews (user_id, admin_id, status, notes, rejection_reason)
    VALUES (target_user_id, auth.uid(), new_status, admin_notes, rejection_reason);
    
    RETURN TRUE;
END;
$$;

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_onboarding_requirements_updated_at
    BEFORE UPDATE ON public.onboarding_requirements
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_onboarding_submissions_updated_at
    BEFORE UPDATE ON public.onboarding_submissions
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_onboarding_reviews_updated_at
    BEFORE UPDATE ON public.onboarding_reviews
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();