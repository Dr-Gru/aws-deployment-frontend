-- Create table for category banners
CREATE TABLE public.cms_category_banners (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  category_slug TEXT NOT NULL,
  title TEXT NOT NULL,
  subtitle TEXT,
  image_url TEXT NOT NULL,
  mobile_image_url TEXT,
  cta_text TEXT,
  cta_url TEXT,
  position INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.cms_category_banners ENABLE ROW LEVEL SECURITY;

-- Create policies for category banners
CREATE POLICY "Admin can manage cms_category_banners" 
ON public.cms_category_banners 
FOR ALL 
USING (EXISTS (
  SELECT 1 FROM profiles 
  WHERE profiles.id = auth.uid() AND profiles.role = 'admin'::user_role
));

CREATE POLICY "Everyone can view active cms_category_banners" 
ON public.cms_category_banners 
FOR SELECT 
USING (is_active = true);

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_cms_category_banners_updated_at
BEFORE UPDATE ON public.cms_category_banners
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert sample category banners for testing
INSERT INTO public.cms_category_banners (category_slug, title, subtitle, image_url, cta_text, cta_url, position) VALUES
('beauty', 'Beauty & Wellness Services', 'Transform your look with professional beauty treatments', 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=1200&h=400&fit=crop', 'Book Now', '/services/beauty', 1),
('beauty', 'Premium Spa Experience', 'Relax and rejuvenate with our luxury spa services', 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1200&h=400&fit=crop', 'Explore Services', '/services/beauty', 2),
('fitness', 'Personal Training', 'Achieve your fitness goals with expert trainers', 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=1200&h=400&fit=crop', 'Start Training', '/services/fitness', 1),
('tech', 'Tech Repair Services', 'Professional device repair and maintenance', 'https://images.unsplash.com/photo-1581092795360-fd1ca04f0952?w=1200&h=400&fit=crop', 'Get Quote', '/services/tech', 1);