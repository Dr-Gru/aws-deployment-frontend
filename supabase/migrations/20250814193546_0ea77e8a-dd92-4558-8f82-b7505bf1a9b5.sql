-- Add policy to allow manufacturers to manage products where they are the manufacturer
CREATE POLICY "Manufacturers can manage their products" 
ON public.products 
FOR ALL 
USING (manufacturer_id = auth.uid());