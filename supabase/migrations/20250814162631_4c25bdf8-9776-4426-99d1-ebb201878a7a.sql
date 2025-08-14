-- Create a dedicated table for partner sections to allow multiple sections
CREATE TABLE IF NOT EXISTS public.cms_partner_sections (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  subtitle TEXT,
  background_image TEXT,
  cta1_text TEXT,
  cta1_link TEXT,
  cta2_text TEXT,
  cta2_link TEXT,
  position INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.cms_partner_sections ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Admin can manage cms_partner_sections" 
ON public.cms_partner_sections 
FOR ALL 
USING (EXISTS (
  SELECT 1 FROM public.profiles 
  WHERE profiles.id = auth.uid() AND profiles.role = 'admin'::user_role
));

CREATE POLICY "Everyone can view active cms_partner_sections" 
ON public.cms_partner_sections 
FOR SELECT 
USING (is_active = true);

-- Create trigger for timestamps
CREATE TRIGGER update_cms_partner_sections_updated_at
BEFORE UPDATE ON public.cms_partner_sections
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Migrate existing partner section data if it exists
INSERT INTO public.cms_partner_sections (title, subtitle, background_image, cta1_text, cta1_link, cta2_text, cta2_link, position)
SELECT 
  COALESCE((SELECT setting_value FROM cms_settings WHERE setting_key = 'partner_section_title'), 'Ready to transform your beauty journey'),
  COALESCE((SELECT setting_value FROM cms_settings WHERE setting_key = 'partner_section_subtitle'), 'Join thousands who have discovered their perfect beauty routine'),
  COALESCE((SELECT setting_value FROM cms_settings WHERE setting_key = 'partner_section_background_image'), '/placeholder.svg'),
  COALESCE((SELECT setting_value FROM cms_settings WHERE setting_key = 'partner_section_cta1_text'), 'Get Started Today'),
  COALESCE((SELECT setting_value FROM cms_settings WHERE setting_key = 'partner_section_cta1_link'), '/auth'),
  COALESCE((SELECT setting_value FROM cms_settings WHERE setting_key = 'partner_section_cta2_text'), 'Browse Services'),
  COALESCE((SELECT setting_value FROM cms_settings WHERE setting_key = 'partner_section_cta2_link'), '/services'),
  0
WHERE NOT EXISTS (SELECT 1 FROM public.cms_partner_sections);