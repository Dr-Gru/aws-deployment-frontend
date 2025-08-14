-- Add new columns to cms_categories for dynamic category references
ALTER TABLE cms_categories 
ADD COLUMN category_id uuid REFERENCES service_categories(id),
ADD COLUMN subcategory_id uuid REFERENCES service_categories(id),
ADD COLUMN product_category_id uuid REFERENCES product_categories_new(id),
ADD COLUMN product_subcategory_id uuid REFERENCES product_categories_new(id);

-- Create index for better performance
CREATE INDEX idx_cms_categories_category_id ON cms_categories(category_id);
CREATE INDEX idx_cms_categories_subcategory_id ON cms_categories(subcategory_id);
CREATE INDEX idx_cms_categories_product_category_id ON cms_categories(product_category_id);
CREATE INDEX idx_cms_categories_product_subcategory_id ON cms_categories(product_subcategory_id);

-- Drop the old title column as it will be dynamic now
ALTER TABLE cms_categories DROP COLUMN IF EXISTS title;