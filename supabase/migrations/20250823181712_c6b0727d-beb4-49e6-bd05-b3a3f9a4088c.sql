-- Create pages table for dynamic page management
CREATE TABLE public.cms_pages (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text,
  content text,
  content_type text NOT NULL DEFAULT 'text', -- 'text' or 'pdf'
  pdf_url text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.cms_pages ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Admin can manage cms_pages" 
ON public.cms_pages 
FOR ALL 
USING (EXISTS (
  SELECT 1 FROM profiles 
  WHERE profiles.id = auth.uid() AND profiles.role = 'admin'::user_role
));

CREATE POLICY "Everyone can view active cms_pages" 
ON public.cms_pages 
FOR SELECT 
USING (is_active = true);

-- Create trigger for updating timestamps
CREATE TRIGGER update_cms_pages_updated_at
BEFORE UPDATE ON public.cms_pages
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Update CMS settings to enforce KSH currency using 'color' type as fallback
INSERT INTO public.cms_theme_settings (setting_key, setting_value, setting_type, description, is_active)
VALUES 
  ('default_currency', 'KSH', 'color', 'Default currency for the platform', true),
  ('supported_currencies', '["KSH"]', 'color', 'List of supported currencies', true)
ON CONFLICT (setting_key) DO UPDATE SET
  setting_value = EXCLUDED.setting_value,
  updated_at = now();

-- Add payment details to profiles for Paystack integration
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS payment_account_type text,
ADD COLUMN IF NOT EXISTS payment_account_details jsonb DEFAULT '{}',
ADD COLUMN IF NOT EXISTS payment_details_verified boolean DEFAULT false;