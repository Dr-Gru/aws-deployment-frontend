-- Clean up ALL remaining blob URLs from services
UPDATE services 
SET image_url = NULL 
WHERE image_url LIKE 'blob:%';

-- Double check and clean any other invalid URLs
UPDATE services 
SET image_url = NULL 
WHERE image_url IS NOT NULL 
  AND image_url NOT LIKE 'http%'
  AND image_url NOT LIKE 'https%';

-- Also clean products just to be safe
UPDATE products 
SET image_url = NULL 
WHERE image_url LIKE 'blob:%';