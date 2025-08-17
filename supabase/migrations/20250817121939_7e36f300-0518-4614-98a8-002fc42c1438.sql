-- Add created_by_role column to products table for role-based filtering
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS created_by_role public.user_role;

-- Update existing products to set created_by_role based on manufacturer_id vs retailer_id
UPDATE public.products 
SET created_by_role = CASE 
  WHEN manufacturer_id IS NOT NULL THEN 'manufacturer'::user_role
  WHEN retailer_id IS NOT NULL THEN 'retailer'::user_role
  ELSE 'retailer'::user_role
END
WHERE created_by_role IS NULL;

-- Make created_by_role NOT NULL now that we've populated it
ALTER TABLE public.products ALTER COLUMN created_by_role SET NOT NULL;

-- Drop and recreate the RLS policy for product visibility with role-based filtering
DROP POLICY IF EXISTS "Everyone can view active products from non-suspended businesses" ON public.products;

-- Clients should only see retailer/vendor products, not manufacturer products
CREATE POLICY "Clients can view retailer products only"
ON public.products
FOR SELECT
USING (
  is_active = true 
  AND created_by_role IN ('retailer', 'vendor')
  AND NOT EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = products.retailer_id 
    AND is_suspended = true
  )
);

-- Retailers can view all products (for restock from manufacturers)
CREATE POLICY "Retailers can view all products for restock"
ON public.products  
FOR SELECT
TO authenticated
USING (
  is_active = true
  AND EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() 
    AND role = 'retailer'::user_role
  )
  AND NOT EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE (id = products.manufacturer_id OR id = products.retailer_id)
    AND is_suspended = true
  )
);

-- Manufacturers can view their own products
CREATE POLICY "Manufacturers can view their own products"
ON public.products
FOR SELECT
TO authenticated  
USING (
  manufacturer_id = auth.uid()
  AND EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() 
    AND role = 'manufacturer'::user_role
  )
);

-- Vendors can view their own products (services)
CREATE POLICY "Vendors can view their own products"
ON public.products
FOR SELECT
TO authenticated
USING (
  retailer_id = auth.uid()
  AND EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() 
    AND role = 'vendor'::user_role
  )
);

-- Add trigger to automatically set created_by_role on insert
CREATE OR REPLACE FUNCTION public.set_product_created_by_role()
RETURNS TRIGGER AS $$
DECLARE
  user_role_val public.user_role;
BEGIN
  -- Get the role of the user creating the product
  SELECT role INTO user_role_val
  FROM public.profiles 
  WHERE id = auth.uid();
  
  -- Set created_by_role based on user's role
  NEW.created_by_role := user_role_val;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER set_product_created_by_role_trigger
  BEFORE INSERT ON public.products
  FOR EACH ROW
  EXECUTE FUNCTION public.set_product_created_by_role();