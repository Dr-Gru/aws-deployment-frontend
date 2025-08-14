-- Add a service_appointments table to handle appointments from cart items
CREATE TABLE public.service_appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL,
  service_id UUID NOT NULL,
  vendor_id UUID NOT NULL,
  staff_id UUID,
  appointment_date TIMESTAMPTZ NOT NULL,
  duration_minutes INTEGER NOT NULL,
  service_price NUMERIC NOT NULL,
  currency TEXT NOT NULL DEFAULT 'USD',
  status TEXT NOT NULL DEFAULT 'pending',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.service_appointments ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view appointments for their orders"
ON public.service_appointments
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM orders o 
    WHERE o.id = service_appointments.order_id 
    AND o.user_id = auth.uid()
  )
);

CREATE POLICY "Vendors can view their service appointments"
ON public.service_appointments
FOR SELECT
USING (vendor_id = auth.uid());

CREATE POLICY "System can manage service appointments"
ON public.service_appointments
FOR ALL
USING (true);

-- Add trigger for updated_at
CREATE TRIGGER update_service_appointments_updated_at
BEFORE UPDATE ON public.service_appointments
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();