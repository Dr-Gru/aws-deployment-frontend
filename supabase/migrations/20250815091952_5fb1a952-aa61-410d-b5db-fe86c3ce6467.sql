-- Clean up invalid blob URLs from existing services
UPDATE services 
SET image_url = NULL 
WHERE image_url LIKE 'blob:%';

-- Optional: Also clean up any invalid blob URLs in products (just in case)
UPDATE products 
SET image_url = NULL 
WHERE image_url LIKE 'blob:%';