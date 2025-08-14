-- Add subcategory field to products table for better data consistency
ALTER TABLE products ADD COLUMN IF NOT EXISTS subcategory text;

-- Add index for better performance when filtering by subcategory
CREATE INDEX IF NOT EXISTS idx_products_subcategory ON products(subcategory);