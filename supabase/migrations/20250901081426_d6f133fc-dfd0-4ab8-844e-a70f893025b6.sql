-- Add missing foreign key relationships to profiles table (only if they don't exist)

-- Add foreign key for flash_sales.partner_id -> profiles.id (if not exists)
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'flash_sales_partner_id_fkey'
    ) THEN
        ALTER TABLE flash_sales 
        ADD CONSTRAINT flash_sales_partner_id_fkey 
        FOREIGN KEY (partner_id) REFERENCES profiles(id) ON DELETE CASCADE;
    END IF;
END $$;

-- Add foreign key for products.retailer_id -> profiles.id (if not exists)
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'products_retailer_id_fkey'
    ) THEN
        ALTER TABLE products 
        ADD CONSTRAINT products_retailer_id_fkey 
        FOREIGN KEY (retailer_id) REFERENCES profiles(id) ON DELETE CASCADE;
    END IF;
END $$;

-- Add foreign key for commission_transactions.business_user_id -> profiles.id (if not exists)
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'commission_transactions_business_user_id_fkey'
    ) THEN
        ALTER TABLE commission_transactions 
        ADD CONSTRAINT commission_transactions_business_user_id_fkey 
        FOREIGN KEY (business_user_id) REFERENCES profiles(id) ON DELETE CASCADE;
    END IF;
END $$;

-- Add foreign key for appointments.client_id -> profiles.id (if not exists)
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'appointments_client_id_fkey'
    ) THEN
        ALTER TABLE appointments 
        ADD CONSTRAINT appointments_client_id_fkey 
        FOREIGN KEY (client_id) REFERENCES profiles(id) ON DELETE CASCADE;
    END IF;
END $$;

-- Add foreign key for appointments.vendor_id -> profiles.id (if not exists)
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'appointments_vendor_id_fkey'
    ) THEN
        ALTER TABLE appointments 
        ADD CONSTRAINT appointments_vendor_id_fkey 
        FOREIGN KEY (vendor_id) REFERENCES profiles(id) ON DELETE CASCADE;
    END IF;
END $$;