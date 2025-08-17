-- Step 1: Database Schema & RLS Setup
-- Create enum types for better type safety
DO $$ BEGIN
    CREATE TYPE order_status_new AS ENUM ('pending', 'paid', 'processing', 'fulfilled', 'cancelled');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE booking_status AS ENUM ('pending', 'confirmed', 'completed', 'cancelled', 'rejected');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE commission_source AS ENUM ('product', 'service');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Update existing orders table to match specification
ALTER TABLE public.orders 
ADD COLUMN IF NOT EXISTS client_id UUID REFERENCES auth.users(id),
ADD COLUMN IF NOT EXISTS retailer_id UUID;

-- Update order_items table to support both products and services
ALTER TABLE public.order_items 
ADD COLUMN IF NOT EXISTS type TEXT CHECK (type IN ('product', 'service')) DEFAULT 'product',
ADD COLUMN IF NOT EXISTS ref_id UUID, -- References either product_id or service_id
ADD COLUMN IF NOT EXISTS title TEXT,
ADD COLUMN IF NOT EXISTS subtotal NUMERIC,
ADD COLUMN IF NOT EXISTS currency TEXT DEFAULT 'USD';

-- Update existing appointments table to be more like bookings specification
ALTER TABLE public.appointments 
ADD COLUMN IF NOT EXISTS start_time TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS end_time TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS price NUMERIC;

-- Update appointments table to use new status enum
DO $$ BEGIN
    ALTER TABLE public.appointments ALTER COLUMN status TYPE booking_status USING status::booking_status;
EXCEPTION
    WHEN invalid_text_representation THEN 
        -- Handle existing values that don't match new enum
        UPDATE public.appointments SET status = 'pending' WHERE status NOT IN ('pending', 'confirmed', 'completed', 'cancelled', 'rejected');
        ALTER TABLE public.appointments ALTER COLUMN status TYPE booking_status USING status::booking_status;
END $$;

-- Create retailer_manufacturer_orders table (enhanced b2b_orders)
CREATE TABLE IF NOT EXISTS public.retailer_manufacturer_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    retailer_id UUID NOT NULL REFERENCES auth.users(id),
    manufacturer_id UUID NOT NULL REFERENCES auth.users(id),
    items JSONB NOT NULL DEFAULT '[]'::jsonb,
    status order_status_new NOT NULL DEFAULT 'pending',
    total_amount NUMERIC NOT NULL DEFAULT 0,
    currency TEXT NOT NULL DEFAULT 'USD',
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create commissions table
CREATE TABLE IF NOT EXISTS public.commissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source commission_source NOT NULL,
    source_id UUID NOT NULL, -- References order_id, booking_id, etc.
    rate NUMERIC NOT NULL DEFAULT 0.00,
    amount NUMERIC NOT NULL DEFAULT 0.00,
    currency TEXT NOT NULL DEFAULT 'USD',
    beneficiary_admin_id UUID REFERENCES auth.users(id),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create availability_slots table (enhanced vendor_schedule_slots)
CREATE TABLE IF NOT EXISTS public.availability_slots (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    vendor_id UUID NOT NULL REFERENCES auth.users(id),
    staff_id UUID REFERENCES public.staff(id),
    start_time TIMESTAMP WITH TIME ZONE NOT NULL,
    end_time TIMESTAMP WITH TIME ZONE NOT NULL,
    is_blocked BOOLEAN NOT NULL DEFAULT false,
    booking_id UUID REFERENCES public.appointments(id),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.retailer_manufacturer_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.commissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.availability_slots ENABLE ROW LEVEL SECURITY;

-- Create comprehensive RLS policies

-- Orders policies
DROP POLICY IF EXISTS "Users can view their own orders" ON public.orders;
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

-- Order items policies  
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

-- Appointments/Bookings policies
CREATE POLICY "Users can view their bookings" ON public.appointments
    FOR SELECT USING (client_id = auth.uid() OR vendor_id = auth.uid());

CREATE POLICY "Vendors can update their bookings" ON public.appointments
    FOR UPDATE USING (vendor_id = auth.uid());

CREATE POLICY "Clients can create bookings" ON public.appointments
    FOR INSERT WITH CHECK (client_id = auth.uid());

-- Retailer manufacturer orders policies
CREATE POLICY "Retailers can view their manufacturer orders" ON public.retailer_manufacturer_orders
    FOR SELECT USING (retailer_id = auth.uid());

CREATE POLICY "Manufacturers can view orders placed with them" ON public.retailer_manufacturer_orders
    FOR SELECT USING (manufacturer_id = auth.uid());

CREATE POLICY "Retailers can create manufacturer orders" ON public.retailer_manufacturer_orders
    FOR INSERT WITH CHECK (retailer_id = auth.uid());

CREATE POLICY "Manufacturers can update their orders" ON public.retailer_manufacturer_orders
    FOR UPDATE USING (manufacturer_id = auth.uid());

-- Commissions policies
CREATE POLICY "Admin can view all commissions" ON public.commissions
    FOR SELECT USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

CREATE POLICY "System can create commissions" ON public.commissions
    FOR INSERT WITH CHECK (true);

-- Availability slots policies
CREATE POLICY "Everyone can view available slots" ON public.availability_slots
    FOR SELECT USING (true);

CREATE POLICY "Vendors can manage their slots" ON public.availability_slots
    FOR ALL USING (vendor_id = auth.uid());

-- Create update trigger for updated_at columns
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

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