-- Step 1: Database Schema & RLS Setup (Fixed)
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

-- Fix appointments status column conversion
-- First update any invalid status values to 'pending'
UPDATE public.appointments SET status = 'pending' 
WHERE status NOT IN ('pending', 'confirmed', 'completed', 'cancelled', 'rejected');

-- Drop the default constraint first
ALTER TABLE public.appointments ALTER COLUMN status DROP DEFAULT;

-- Then convert the column type
ALTER TABLE public.appointments ALTER COLUMN status TYPE booking_status USING status::booking_status;

-- Add the default back
ALTER TABLE public.appointments ALTER COLUMN status SET DEFAULT 'pending'::booking_status;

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