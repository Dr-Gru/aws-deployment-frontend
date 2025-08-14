-- Update existing products to set manufacturer_id where it's null but retailer_id exists
-- This allows manufacturer users to edit products they created
UPDATE public.products 
SET manufacturer_id = retailer_id 
WHERE manufacturer_id IS NULL 
AND retailer_id IS NOT NULL;