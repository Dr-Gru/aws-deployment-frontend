-- First ensure we have commission settings for all roles
INSERT INTO public.commission_settings (role, commission_rate, is_active) VALUES
('vendor', 5.0, true),
('retailer', 3.0, true), 
('manufacturer', 2.5, true)
ON CONFLICT (role) DO UPDATE SET
  commission_rate = EXCLUDED.commission_rate,
  is_active = EXCLUDED.is_active;

-- Insert sample commission transactions for testing
-- Note: Using the admin user ID as a placeholder for business users since we don't have actual business users yet
INSERT INTO public.commission_transactions (
  business_user_id,
  business_role,
  transaction_type,
  transaction_id,
  transaction_amount,
  commission_rate,
  commission_amount,
  payment_status,
  metadata
) VALUES
-- Vendor service booking transaction
('570f078c-967b-4f9f-abcf-4b95a92f42d8', 'vendor', 'service_booking', 'TXN-001', 150.00, 5.0, 7.50, 'completed', '{"service_name": "Hair Styling", "appointment_id": "apt-001"}'),

-- Retailer product purchase transaction  
('570f078c-967b-4f9f-abcf-4b95a92f42d8', 'retailer', 'product_purchase', 'TXN-002', 89.99, 3.0, 2.70, 'completed', '{"product_name": "Beauty Kit", "order_id": "ord-001"}'),

-- Manufacturer restock transaction
('570f078c-967b-4f9f-abcf-4b95a92f42d8', 'manufacturer', 'restock_order', 'TXN-003', 500.00, 2.5, 12.50, 'pending', '{"product_batch": "BATCH-001", "quantity": 100}'),

-- Additional transactions for better testing
('570f078c-967b-4f9f-abcf-4b95a92f42d8', 'vendor', 'service_booking', 'TXN-004', 200.00, 5.0, 10.00, 'completed', '{"service_name": "Manicure", "appointment_id": "apt-002"}'),
('570f078c-967b-4f9f-abcf-4b95a92f42d8', 'retailer', 'product_purchase', 'TXN-005', 45.50, 3.0, 1.37, 'failed', '{"product_name": "Lipstick", "order_id": "ord-002", "error": "Payment declined"}');