-- Update existing products for current manufacturer user
UPDATE products 
SET manufacturer_id = retailer_id 
WHERE manufacturer_id IS NULL 
AND retailer_id = '1c25e03b-8add-443f-a9f2-b7cef65c27fa';