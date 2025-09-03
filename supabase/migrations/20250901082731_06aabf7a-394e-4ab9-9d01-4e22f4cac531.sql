-- Add missing foreign key relationships for flash_sale_items table

-- Add foreign key for flash_sale_items.product_id -> products.id (if not exists)
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'flash_sale_items_product_id_fkey'
    ) THEN
        ALTER TABLE flash_sale_items 
        ADD CONSTRAINT flash_sale_items_product_id_fkey 
        FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE;
    END IF;
END $$;

-- Add foreign key for flash_sale_items.service_id -> services.id (if not exists)
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'flash_sale_items_service_id_fkey'
    ) THEN
        ALTER TABLE flash_sale_items 
        ADD CONSTRAINT flash_sale_items_service_id_fkey 
        FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE CASCADE;
    END IF;
END $$;