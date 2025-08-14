-- Create order_items table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.order_items (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id uuid NOT NULL,
  product_id uuid NOT NULL,
  quantity integer NOT NULL,
  unit_price numeric NOT NULL,
  total_price numeric NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS on order_items
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for order_items
CREATE POLICY "System can manage order items"
ON public.order_items
FOR ALL
USING (true);

CREATE POLICY "Users can view order items for their orders"
ON public.order_items
FOR SELECT
USING (EXISTS (
  SELECT 1 FROM orders o 
  WHERE o.id = order_items.order_id 
    AND o.user_id = auth.uid()
));

-- Now fix the infinite recursion in orders table policies
-- Drop the problematic policy
DROP POLICY IF EXISTS "Vendors can view orders for their products" ON orders;

-- Create a security definer function to check if user can view an order
CREATE OR REPLACE FUNCTION public.can_user_view_order(order_id uuid, user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO ''
AS $$
  SELECT EXISTS (
    SELECT 1 
    FROM order_items oi
    JOIN products p ON oi.product_id = p.id
    WHERE oi.order_id = order_id 
      AND p.retailer_id = user_id
  );
$$;

-- Create new non-recursive policy using the security definer function
CREATE POLICY "Vendors can view orders for their products"
ON orders
FOR SELECT
USING (public.can_user_view_order(id, auth.uid()));