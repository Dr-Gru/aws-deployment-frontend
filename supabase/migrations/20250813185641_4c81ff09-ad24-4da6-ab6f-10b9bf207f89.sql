-- Add category ID fields to services table
ALTER TABLE services 
ADD COLUMN category_id uuid REFERENCES service_categories(id),
ADD COLUMN subcategory_id uuid REFERENCES service_categories(id),
ADD COLUMN actual_service_id uuid REFERENCES service_categories(id);