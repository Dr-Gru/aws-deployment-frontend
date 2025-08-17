-- Add missing RLS policies for the new tables

-- Create comprehensive RLS policies

-- Orders policies (enhanced)
DROP POLICY IF EXISTS "Clients can view their orders" ON public.orders;
DROP POLICY IF EXISTS "Retailers can view orders for their products" ON public.orders;
DROP POLICY IF EXISTS "Retailers can update their orders" ON public.orders;
DROP POLICY IF EXISTS "Admin can manage all orders" ON public.orders;

CREATE POLICY "Clients can view their orders" ON public.orders
    FOR SELECT USING (client_id = auth.uid() OR user_id = auth.uid());

CREATE POLICY "Retailers can view orders for their products" ON public.orders
    FOR SELECT USING (
        retailer_id = auth.uid() OR 
        EXISTS (
            SELECT 1 FROM public.order_items oi 
            JOIN public.products p ON oi.product_id = p.id 
            WHERE oi.order_id = orders.id AND p.retailer_id = auth.uid()
        )
    );

CREATE POLICY "Retailers can update their orders" ON public.orders
    FOR UPDATE USING (retailer_id = auth.uid());

CREATE POLICY "Admin can manage all orders" ON public.orders
    FOR ALL USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

CREATE POLICY "System can create orders" ON public.orders
    FOR INSERT WITH CHECK (true);

-- Order items policies (enhanced)
DROP POLICY IF EXISTS "Users can view order items for their orders" ON public.order_items;
DROP POLICY IF EXISTS "System can manage order items" ON public.order_items;

CREATE POLICY "Users can view order items for their orders" ON public.order_items
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.orders o 
            WHERE o.id = order_items.order_id 
            AND (o.user_id = auth.uid() OR o.client_id = auth.uid() OR o.retailer_id = auth.uid())
        )
    );

CREATE POLICY "System can manage order items" ON public.order_items
    FOR ALL USING (true);

-- Appointments/Bookings policies (enhanced)
DROP POLICY IF EXISTS "Users can view their bookings" ON public.appointments;
DROP POLICY IF EXISTS "Vendors can update their bookings" ON public.appointments;
DROP POLICY IF EXISTS "Clients can create bookings" ON public.appointments;

CREATE POLICY "Users can view their bookings" ON public.appointments
    FOR SELECT USING (client_id = auth.uid() OR vendor_id = auth.uid());

CREATE POLICY "Vendors can update their bookings" ON public.appointments
    FOR UPDATE USING (vendor_id = auth.uid());

CREATE POLICY "Clients can create bookings" ON public.appointments
    FOR INSERT WITH CHECK (client_id = auth.uid());

CREATE POLICY "Admin can manage all bookings" ON public.appointments
    FOR ALL USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

-- Retailer manufacturer orders policies
CREATE POLICY "Retailers can view their manufacturer orders" ON public.retailer_manufacturer_orders
    FOR SELECT USING (retailer_id = auth.uid());

CREATE POLICY "Manufacturers can view orders placed with them" ON public.retailer_manufacturer_orders
    FOR SELECT USING (manufacturer_id = auth.uid());

CREATE POLICY "Retailers can create manufacturer orders" ON public.retailer_manufacturer_orders
    FOR INSERT WITH CHECK (retailer_id = auth.uid());

CREATE POLICY "Manufacturers can update their orders" ON public.retailer_manufacturer_orders
    FOR UPDATE USING (manufacturer_id = auth.uid());

CREATE POLICY "Admin can manage all manufacturer orders" ON public.retailer_manufacturer_orders
    FOR ALL USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

-- Commissions policies
CREATE POLICY "Admin can view all commissions" ON public.commissions
    FOR SELECT USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

CREATE POLICY "System can create commissions" ON public.commissions
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Admin can manage commissions" ON public.commissions
    FOR ALL USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

-- Availability slots policies
CREATE POLICY "Everyone can view available slots" ON public.availability_slots
    FOR SELECT USING (true);

CREATE POLICY "Vendors can manage their slots" ON public.availability_slots
    FOR ALL USING (vendor_id = auth.uid());

CREATE POLICY "Admin can manage all slots" ON public.availability_slots
    FOR ALL USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

-- Add update triggers for updated_at columns
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Add update triggers
DROP TRIGGER IF EXISTS update_retailer_manufacturer_orders_updated_at ON public.retailer_manufacturer_orders;
CREATE TRIGGER update_retailer_manufacturer_orders_updated_at
    BEFORE UPDATE ON public.retailer_manufacturer_orders
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_availability_slots_updated_at ON public.availability_slots;
CREATE TRIGGER update_availability_slots_updated_at
    BEFORE UPDATE ON public.availability_slots
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();