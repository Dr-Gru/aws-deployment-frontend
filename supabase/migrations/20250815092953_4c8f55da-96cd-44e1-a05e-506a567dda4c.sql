-- Final cleanup of any remaining blob URLs
UPDATE services SET image_url = NULL WHERE image_url LIKE 'blob:%';
UPDATE products SET image_url = NULL WHERE image_url LIKE 'blob:%';