-- Update existing products to set manufacturer_id where it's null
-- This is for users who created products as retailers but want to manage them as manufacturers
UPDATE products 
SET manufacturer_id = retailer_id 
WHERE manufacturer_id IS NULL 
AND retailer_id = 'a24b7633-a813-4444-882b-b3f3c0551353';