-- Create vendor_schedule_slots table for dynamic schedule management
CREATE TABLE IF NOT EXISTS public.vendor_schedule_slots (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  vendor_id UUID NOT NULL,
  slot_date DATE NOT NULL,
  slot_time TIME NOT NULL,
  is_blocked BOOLEAN NOT NULL DEFAULT false,
  appointment_id UUID NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(vendor_id, slot_date, slot_time)
);

-- Enable RLS
ALTER TABLE public.vendor_schedule_slots ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Vendors can manage their own schedule slots" 
ON public.vendor_schedule_slots 
FOR ALL 
USING (vendor_id = auth.uid());

CREATE POLICY "Everyone can view available slots" 
ON public.vendor_schedule_slots 
FOR SELECT 
USING (true);

-- Create function to automatically block slot when appointment is confirmed
CREATE OR REPLACE FUNCTION public.handle_appointment_status_change()
RETURNS TRIGGER AS $$
BEGIN
  -- If appointment is confirmed, block the slot
  IF NEW.status = 'confirmed' AND OLD.status != 'confirmed' THEN
    INSERT INTO public.vendor_schedule_slots (
      vendor_id, 
      slot_date, 
      slot_time, 
      is_blocked, 
      appointment_id
    )
    VALUES (
      NEW.vendor_id,
      NEW.appointment_date::date,
      NEW.appointment_date::time,
      true,
      NEW.id
    )
    ON CONFLICT (vendor_id, slot_date, slot_time) 
    DO UPDATE SET 
      is_blocked = true,
      appointment_id = NEW.id,
      updated_at = now();
  END IF;

  -- If appointment is cancelled, unblock the slot
  IF NEW.status = 'cancelled' AND OLD.status != 'cancelled' THEN
    UPDATE public.vendor_schedule_slots
    SET is_blocked = false, appointment_id = NULL, updated_at = now()
    WHERE vendor_id = NEW.vendor_id 
      AND slot_date = NEW.appointment_date::date 
      AND slot_time = NEW.appointment_date::time;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for appointment status changes
CREATE TRIGGER appointment_status_change_trigger
  AFTER UPDATE ON public.appointments
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_appointment_status_change();

-- Create CMS settings table for checkout toggle
CREATE TABLE IF NOT EXISTS public.cms_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  setting_key TEXT NOT NULL UNIQUE,
  setting_value TEXT NOT NULL,
  setting_type TEXT NOT NULL DEFAULT 'string',
  description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS for CMS settings
ALTER TABLE public.cms_settings ENABLE ROW LEVEL SECURITY;

-- Create policies for CMS settings
CREATE POLICY "Admin can manage cms_settings" 
ON public.cms_settings 
FOR ALL 
USING (EXISTS (
  SELECT 1 FROM public.profiles 
  WHERE id = auth.uid() AND role = 'admin'
));

CREATE POLICY "Everyone can view active cms_settings" 
ON public.cms_settings 
FOR SELECT 
USING (is_active = true);

-- Insert default checkout setting
INSERT INTO public.cms_settings (setting_key, setting_value, setting_type, description)
VALUES (
  'allow_checkout_without_login',
  'false',
  'boolean',
  'Allow users to checkout products and services without signing in'
) ON CONFLICT (setting_key) DO NOTHING;

-- Add realtime capabilities
ALTER TABLE public.vendor_schedule_slots REPLICA IDENTITY FULL;
ALTER PUBLICATION supabase_realtime ADD TABLE public.vendor_schedule_slots;

-- Add updated_at trigger for both tables
CREATE TRIGGER update_vendor_schedule_slots_updated_at
  BEFORE UPDATE ON public.vendor_schedule_slots
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_cms_settings_updated_at
  BEFORE UPDATE ON public.cms_settings
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();