-- Add QC status and categories to products table
ALTER TABLE public.products 
ADD COLUMN IF NOT EXISTS qc_status text DEFAULT 'pending' CHECK (qc_status IN ('pending', 'passed', 'rejected'));

ALTER TABLE public.products 
ADD COLUMN IF NOT EXISTS sku text;

ALTER TABLE public.products 
ADD COLUMN IF NOT EXISTS tags text[];

-- Create categories table for manufacturers
CREATE TABLE IF NOT EXISTS public.product_categories (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  manufacturer_id uuid NOT NULL,
  name text NOT NULL,
  description text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(manufacturer_id, name)
);

-- Enable RLS for product_categories
ALTER TABLE public.product_categories ENABLE ROW LEVEL SECURITY;

-- Create policies for product_categories
CREATE POLICY "Manufacturers can manage their categories" 
ON public.product_categories 
FOR ALL 
USING (manufacturer_id = auth.uid());

CREATE POLICY "Everyone can view active categories" 
ON public.product_categories 
FOR SELECT 
USING (is_active = true);

-- Create product_category_mappings table
CREATE TABLE IF NOT EXISTS public.product_category_mappings (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  product_id uuid NOT NULL,
  category_id uuid NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(product_id, category_id)
);

-- Enable RLS for product_category_mappings
ALTER TABLE public.product_category_mappings ENABLE ROW LEVEL SECURITY;

-- Create policies for product_category_mappings
CREATE POLICY "Product owners can manage mappings" 
ON public.product_category_mappings 
FOR ALL 
USING (EXISTS (
  SELECT 1 FROM products p 
  WHERE p.id = product_category_mappings.product_id 
  AND p.retailer_id = auth.uid()
));

CREATE POLICY "Everyone can view active mappings" 
ON public.product_category_mappings 
FOR SELECT 
USING (true);

-- Add trigger for updated_at on categories
CREATE TRIGGER update_product_categories_updated_at
BEFORE UPDATE ON public.product_categories
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();