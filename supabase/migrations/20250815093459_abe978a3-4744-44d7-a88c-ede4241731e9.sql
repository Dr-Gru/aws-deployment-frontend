-- Final comprehensive cleanup of ALL blob URLs
UPDATE services SET image_url = NULL WHERE image_url LIKE 'blob:%' OR image_url LIKE '%blob%';
UPDATE products SET image_url = NULL WHERE image_url LIKE 'blob:%' OR image_url LIKE '%blob%';

-- Also clean any malformed URLs
UPDATE services SET image_url = NULL WHERE image_url IS NOT NULL AND image_url NOT LIKE 'http%';
UPDATE products SET image_url = NULL WHERE image_url IS NOT NULL AND image_url NOT LIKE 'http%';