-- Create CMS tables for comprehensive content management

-- 1. Home Page Banners/Sliders
CREATE TABLE public.cms_banners (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  subtitle TEXT,
  image_url TEXT NOT NULL,
  mobile_image_url TEXT,
  cta_text TEXT,
  cta_link TEXT,
  position INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 2. Featured Items (products, services, vendors)
CREATE TABLE public.cms_featured_items (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  item_type TEXT NOT NULL CHECK (item_type IN ('product', 'service', 'vendor', 'retailer', 'manufacturer')),
  item_id UUID NOT NULL,
  position INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(item_type, item_id)
);

-- 3. Footer Content Management
CREATE TABLE public.cms_footer_content (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  section_key TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  content JSONB NOT NULL DEFAULT '{}',
  position INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 4. Page-Level Headers/Banners
CREATE TABLE public.cms_page_banners (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  page_route TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  subtitle TEXT,
  image_url TEXT NOT NULL,
  mobile_image_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 5. Popups & Announcement Modals
CREATE TABLE public.cms_popups (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  popup_type TEXT NOT NULL CHECK (popup_type IN ('promotion', 'alert', 'discount', 'maintenance', 'announcement')),
  target_pages TEXT[] DEFAULT '{}',
  start_date TIMESTAMP WITH TIME ZONE,
  end_date TIMESTAMP WITH TIME ZONE,
  max_displays_per_session INTEGER DEFAULT 1,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 6. Global Theme Customization
CREATE TABLE public.cms_theme_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  setting_key TEXT NOT NULL UNIQUE,
  setting_value TEXT NOT NULL,
  setting_type TEXT NOT NULL CHECK (setting_type IN ('color', 'font_size', 'spacing', 'radius', 'shadow', 'mode')),
  description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.cms_banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cms_featured_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cms_footer_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cms_page_banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cms_popups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cms_theme_settings ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for admin-only access
CREATE POLICY "Admin can manage cms_banners" 
ON public.cms_banners 
FOR ALL 
USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

CREATE POLICY "Everyone can view active cms_banners" 
ON public.cms_banners 
FOR SELECT 
USING (is_active = true);

CREATE POLICY "Admin can manage cms_featured_items" 
ON public.cms_featured_items 
FOR ALL 
USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

CREATE POLICY "Everyone can view active cms_featured_items" 
ON public.cms_featured_items 
FOR SELECT 
USING (is_active = true);

CREATE POLICY "Admin can manage cms_footer_content" 
ON public.cms_footer_content 
FOR ALL 
USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

CREATE POLICY "Everyone can view active cms_footer_content" 
ON public.cms_footer_content 
FOR SELECT 
USING (is_active = true);

CREATE POLICY "Admin can manage cms_page_banners" 
ON public.cms_page_banners 
FOR ALL 
USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

CREATE POLICY "Everyone can view active cms_page_banners" 
ON public.cms_page_banners 
FOR SELECT 
USING (is_active = true);

CREATE POLICY "Admin can manage cms_popups" 
ON public.cms_popups 
FOR ALL 
USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

CREATE POLICY "Everyone can view active cms_popups" 
ON public.cms_popups 
FOR SELECT 
USING (is_active = true);

CREATE POLICY "Admin can manage cms_theme_settings" 
ON public.cms_theme_settings 
FOR ALL 
USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

CREATE POLICY "Everyone can view active cms_theme_settings" 
ON public.cms_theme_settings 
FOR SELECT 
USING (is_active = true);

-- Create triggers for updated_at
CREATE TRIGGER update_cms_banners_updated_at
BEFORE UPDATE ON public.cms_banners
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_cms_featured_items_updated_at
BEFORE UPDATE ON public.cms_featured_items
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_cms_footer_content_updated_at
BEFORE UPDATE ON public.cms_footer_content
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_cms_page_banners_updated_at
BEFORE UPDATE ON public.cms_page_banners
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_cms_popups_updated_at
BEFORE UPDATE ON public.cms_popups
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_cms_theme_settings_updated_at
BEFORE UPDATE ON public.cms_theme_settings
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert default footer content
INSERT INTO public.cms_footer_content (section_key, title, content, position) VALUES
('about', 'About Urembo Hub', '{"text": "Your premier destination for beauty services and products", "links": []}', 1),
('quick_links', 'Quick Links', '{"links": [{"text": "Services", "url": "/services"}, {"text": "Products", "url": "/shop"}, {"text": "Browse", "url": "/browse"}]}', 2),
('contact', 'Contact Info', '{"email": "info@urembo.hub", "phone": "+254 700 000 000", "address": "Nairobi, Kenya"}', 3),
('social', 'Follow Us', '{"links": [{"platform": "facebook", "url": "#"}, {"platform": "instagram", "url": "#"}, {"platform": "twitter", "url": "#"}]}', 4);

-- Insert default theme settings
INSERT INTO public.cms_theme_settings (setting_key, setting_value, setting_type, description) VALUES
('primary_color', 'hsl(222.2, 84%, 4.9%)', 'color', 'Primary brand color'),
('secondary_color', 'hsl(210, 40%, 98%)', 'color', 'Secondary color'),
('accent_color', 'hsl(222.2, 84%, 4.9%)', 'color', 'Accent color'),
('font_size_base', '14px', 'font_size', 'Base font size'),
('border_radius', '0.5rem', 'radius', 'Default border radius'),
('theme_mode', 'light', 'mode', 'Default theme mode');

-- Create storage bucket for CMS images
INSERT INTO storage.buckets (id, name, public) VALUES ('cms-assets', 'cms-assets', true);

-- Create storage policies for CMS assets
CREATE POLICY "Admin can upload CMS assets" 
ON storage.objects 
FOR INSERT 
WITH CHECK (bucket_id = 'cms-assets' AND auth.uid() IN (SELECT id FROM profiles WHERE role = 'admin'));

CREATE POLICY "Admin can update CMS assets" 
ON storage.objects 
FOR UPDATE 
USING (bucket_id = 'cms-assets' AND auth.uid() IN (SELECT id FROM profiles WHERE role = 'admin'));

CREATE POLICY "Admin can delete CMS assets" 
ON storage.objects 
FOR DELETE 
USING (bucket_id = 'cms-assets' AND auth.uid() IN (SELECT id FROM profiles WHERE role = 'admin'));

CREATE POLICY "Everyone can view CMS assets" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'cms-assets');