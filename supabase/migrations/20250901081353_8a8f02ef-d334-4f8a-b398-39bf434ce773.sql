-- Add missing foreign key relationships to profiles table

-- Add foreign key for flash_sales.partner_id -> profiles.id
ALTER TABLE flash_sales 
ADD CONSTRAINT flash_sales_partner_id_fkey 
FOREIGN KEY (partner_id) REFERENCES profiles(id) ON DELETE CASCADE;

-- Add foreign key for products.retailer_id -> profiles.id  
ALTER TABLE products 
ADD CONSTRAINT products_retailer_id_fkey 
FOREIGN KEY (retailer_id) REFERENCES profiles(id) ON DELETE CASCADE;

-- Add foreign key for services.vendor_id -> profiles.id
ALTER TABLE services 
ADD CONSTRAINT services_vendor_id_fkey 
FOREIGN KEY (vendor_id) REFERENCES profiles(id) ON DELETE CASCADE;

-- Add foreign key for commission_transactions.business_user_id -> profiles.id
ALTER TABLE commission_transactions 
ADD CONSTRAINT commission_transactions_business_user_id_fkey 
FOREIGN KEY (business_user_id) REFERENCES profiles(id) ON DELETE CASCADE;

-- Add foreign key for appointments.client_id -> profiles.id
ALTER TABLE appointments 
ADD CONSTRAINT appointments_client_id_fkey 
FOREIGN KEY (client_id) REFERENCES profiles(id) ON DELETE CASCADE;

-- Add foreign key for appointments.vendor_id -> profiles.id  
ALTER TABLE appointments 
ADD CONSTRAINT appointments_vendor_id_fkey 
FOREIGN KEY (vendor_id) REFERENCES profiles(id) ON DELETE CASCADE;

-- Add foreign key for orders.user_id -> profiles.id (where user_id is not null)
ALTER TABLE orders 
ADD CONSTRAINT orders_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE SET NULL;

-- Add foreign key for orders.client_id -> profiles.id (where client_id is not null)
ALTER TABLE orders 
ADD CONSTRAINT orders_client_id_fkey 
FOREIGN KEY (client_id) REFERENCES profiles(id) ON DELETE SET NULL;

-- Add foreign key for orders.retailer_id -> profiles.id (where retailer_id is not null)
ALTER TABLE orders 
ADD CONSTRAINT orders_retailer_id_fkey 
FOREIGN KEY (retailer_id) REFERENCES profiles(id) ON DELETE SET NULL;