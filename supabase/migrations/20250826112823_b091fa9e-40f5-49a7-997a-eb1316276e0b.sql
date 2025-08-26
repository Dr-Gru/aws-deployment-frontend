-- Create admin currency settings table
CREATE TABLE public.admin_currency_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  currency_code TEXT NOT NULL,
  currency_name TEXT NOT NULL,
  currency_symbol TEXT NOT NULL,
  is_default BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  exchange_rate NUMERIC DEFAULT 1.0,
  updated_by UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.admin_currency_settings ENABLE ROW LEVEL SECURITY;

-- RLS policies for admin currency settings
CREATE POLICY "Admin can manage currency settings"
ON public.admin_currency_settings FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role = 'admin'
  )
);

CREATE POLICY "Everyone can view active currency settings"
ON public.admin_currency_settings FOR SELECT
USING (is_active = true);

-- Insert default currencies
INSERT INTO public.admin_currency_settings (currency_code, currency_name, currency_symbol, is_default, is_active) VALUES
('USD', 'US Dollar', '$', false, true),
('EUR', 'Euro', '€', false, true),
('GBP', 'British Pound', '£', false, true),
('NGN', 'Nigerian Naira', '₦', true, true),
('KES', 'Kenyan Shilling', 'KSh', false, true),
('ZAR', 'South African Rand', 'R', false, true);

-- Add trigger for updated_at
CREATE TRIGGER update_admin_currency_settings_updated_at
  BEFORE UPDATE ON public.admin_currency_settings
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create index for performance
CREATE INDEX idx_admin_currency_settings_default ON public.admin_currency_settings(is_default, is_active);
CREATE INDEX idx_admin_currency_settings_active ON public.admin_currency_settings(is_active);