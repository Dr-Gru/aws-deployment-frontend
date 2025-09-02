-- Fix RLS policy for tables that were missing policies
-- Add missing policies for vendor_schedule_slots table
CREATE POLICY "Admin can manage all vendor schedule slots" ON public.vendor_schedule_slots
FOR ALL USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Fix function search paths by adding SET search_path
CREATE OR REPLACE FUNCTION public.update_ticket_activity()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
BEGIN
  UPDATE public.tickets 
  SET last_activity_at = now()
  WHERE id = NEW.ticket_id;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.set_shipment_number()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
BEGIN
  IF NEW.shipment_number IS NULL OR NEW.shipment_number = '' THEN
    NEW.shipment_number := public.generate_shipment_number();
  END IF;
  RETURN NEW;
END;
$$;