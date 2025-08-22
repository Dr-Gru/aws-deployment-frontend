-- Add new order statuses to support the enhanced checkout flow
ALTER TYPE order_status ADD VALUE IF NOT EXISTS 'pending_confirmation';
ALTER TYPE order_status ADD VALUE IF NOT EXISTS 'confirmed';

-- Update the orders table status column default
ALTER TABLE orders ALTER COLUMN status SET DEFAULT 'pending';

-- Add index for better order filtering performance
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_user_retailer ON orders(user_id, retailer_id);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);