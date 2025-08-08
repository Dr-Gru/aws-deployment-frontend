-- Create cms_categories table for managing beauty services and products
CREATE TABLE public.cms_categories (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  category_type TEXT NOT NULL CHECK (category_type IN ('service', 'product')),
  title TEXT NOT NULL,
  image_url TEXT NOT NULL,
  provider_count INTEGER NOT NULL DEFAULT 0,
  position INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.cms_categories ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Admin can manage cms_categories" 
ON public.cms_categories 
FOR ALL 
USING (EXISTS (
  SELECT 1 FROM public.profiles 
  WHERE id = auth.uid() AND role = 'admin'::user_role
));

CREATE POLICY "Everyone can view active cms_categories" 
ON public.cms_categories 
FOR SELECT 
USING (is_active = true);

-- Create trigger for updated_at
CREATE TRIGGER update_cms_categories_updated_at
BEFORE UPDATE ON public.cms_categories
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();