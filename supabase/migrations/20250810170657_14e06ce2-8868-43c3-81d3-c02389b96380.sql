-- Create hierarchical category tables for services and products

-- Service Categories (3-level hierarchy)
CREATE TABLE public.service_categories (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  image_url TEXT,
  parent_id UUID REFERENCES public.service_categories(id) ON DELETE CASCADE,
  level INTEGER NOT NULL CHECK (level IN (1, 2, 3)), -- 1=Category, 2=Subcategory, 3=Actual Service
  position INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Product Categories (2-level hierarchy)
CREATE TABLE public.product_categories_new (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  image_url TEXT,
  parent_id UUID REFERENCES public.product_categories_new(id) ON DELETE CASCADE,
  level INTEGER NOT NULL CHECK (level IN (1, 2)), -- 1=Category, 2=Subcategory
  position INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add indexes for better performance
CREATE INDEX idx_service_categories_parent_id ON public.service_categories(parent_id);
CREATE INDEX idx_service_categories_level ON public.service_categories(level);
CREATE INDEX idx_service_categories_slug ON public.service_categories(slug);
CREATE INDEX idx_service_categories_active ON public.service_categories(is_active);

CREATE INDEX idx_product_categories_new_parent_id ON public.product_categories_new(parent_id);
CREATE INDEX idx_product_categories_new_level ON public.product_categories_new(level);
CREATE INDEX idx_product_categories_new_slug ON public.product_categories_new(slug);
CREATE INDEX idx_product_categories_new_active ON public.product_categories_new(is_active);

-- Enable RLS
ALTER TABLE public.service_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_categories_new ENABLE ROW LEVEL SECURITY;

-- RLS Policies for service_categories
CREATE POLICY "Everyone can view active service categories" 
ON public.service_categories 
FOR SELECT 
USING (is_active = true);

CREATE POLICY "Admin can manage service categories" 
ON public.service_categories 
FOR ALL 
USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role = 'admin'::public.user_role
  )
);

-- RLS Policies for product_categories_new
CREATE POLICY "Everyone can view active product categories" 
ON public.product_categories_new 
FOR SELECT 
USING (is_active = true);

CREATE POLICY "Admin can manage product categories" 
ON public.product_categories_new 
FOR ALL 
USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role = 'admin'::public.user_role
  )
);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updating timestamps
CREATE TRIGGER update_service_categories_updated_at
  BEFORE UPDATE ON public.service_categories
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_product_categories_new_updated_at
  BEFORE UPDATE ON public.product_categories_new
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Function to generate slug from name
CREATE OR REPLACE FUNCTION public.generate_slug(input_text TEXT)
RETURNS TEXT AS $$
BEGIN
  RETURN lower(regexp_replace(trim(input_text), '[^a-zA-Z0-9]+', '-', 'g'));
END;
$$ LANGUAGE plpgsql IMMUTABLE;