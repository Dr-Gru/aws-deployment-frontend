-- Fix infinite recursion in orders table policies
-- Drop the problematic policy that causes recursion
DROP POLICY IF EXISTS "Vendors can view orders for their products" ON orders;

-- For now, simply remove the vendor access to orders until order_items table is properly set up
-- This will allow order creation to work without recursion
-- Vendors will only see orders through their own user_id if they are the customer

-- The remaining policies on orders table are:
-- 1. "System can update orders" - USING (true) 
-- 2. "Users can create orders" - WITH CHECK ((user_id = auth.uid()) OR (user_id IS NULL))
-- 3. "Users can view their own orders" - USING (user_id = auth.uid())

-- These policies don't cause recursion and allow both guest and signed-in checkout