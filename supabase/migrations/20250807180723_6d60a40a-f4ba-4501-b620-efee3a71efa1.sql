-- Add metadata column to services table for storing additional service information
ALTER TABLE public.services ADD COLUMN metadata jsonb DEFAULT '{}'::jsonb;

-- Add delivery_method column for storing service delivery options
ALTER TABLE public.services ADD COLUMN delivery_method text;