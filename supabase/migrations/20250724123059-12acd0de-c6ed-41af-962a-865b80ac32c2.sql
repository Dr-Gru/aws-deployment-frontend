-- Create commission settings table for admin-controlled rates
CREATE TABLE public.commission_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  role user_role NOT NULL UNIQUE,
  commission_rate DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_by UUID REFERENCES auth.users(id)
);

-- Insert default commission rates
INSERT INTO public.commission_settings (role, commission_rate) VALUES
  ('vendor', 15.00),
  ('retailer', 10.00),
  ('manufacturer', 10.00);

-- Create commission transactions table for logging real-time deductions
CREATE TABLE public.commission_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_user_id UUID NOT NULL REFERENCES auth.users(id),
  business_role user_role NOT NULL,
  transaction_type TEXT NOT NULL, -- 'service_booking', 'product_purchase', 'restock_order'
  transaction_id TEXT NOT NULL,
  transaction_amount DECIMAL(10,2) NOT NULL,
  commission_rate DECIMAL(5,2) NOT NULL,
  commission_amount DECIMAL(10,2) NOT NULL,
  payment_status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'completed', 'failed'
  payment_method_id TEXT,
  stripe_payment_intent_id TEXT,
  processed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  metadata JSONB DEFAULT '{}'::jsonb
);

-- Create payment methods table for storing business user payment cards
CREATE TABLE public.payment_methods (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id),
  stripe_payment_method_id TEXT NOT NULL,
  card_brand TEXT NOT NULL,
  card_last4 TEXT NOT NULL,
  card_exp_month INTEGER NOT NULL,
  card_exp_year INTEGER NOT NULL,
  is_default BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.commission_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.commission_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_methods ENABLE ROW LEVEL SECURITY;

-- RLS Policies for commission_settings (Admin only)
CREATE POLICY "Admin can view all commission settings" 
ON public.commission_settings 
FOR SELECT 
USING (EXISTS (
  SELECT 1 FROM public.profiles 
  WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
));

CREATE POLICY "Admin can update commission settings" 
ON public.commission_settings 
FOR UPDATE 
USING (EXISTS (
  SELECT 1 FROM public.profiles 
  WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
));

-- RLS Policies for commission_transactions
CREATE POLICY "Users can view their own commission transactions" 
ON public.commission_transactions 
FOR SELECT 
USING (business_user_id = auth.uid());

CREATE POLICY "Admin can view all commission transactions" 
ON public.commission_transactions 
FOR SELECT 
USING (EXISTS (
  SELECT 1 FROM public.profiles 
  WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
));

CREATE POLICY "System can insert commission transactions" 
ON public.commission_transactions 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "System can update commission transactions" 
ON public.commission_transactions 
FOR UPDATE 
USING (true);

-- RLS Policies for payment_methods
CREATE POLICY "Users can view their own payment methods" 
ON public.payment_methods 
FOR SELECT 
USING (user_id = auth.uid());

CREATE POLICY "Users can insert their own payment methods" 
ON public.payment_methods 
FOR INSERT 
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own payment methods" 
ON public.payment_methods 
FOR UPDATE 
USING (user_id = auth.uid());

CREATE POLICY "Users can delete their own payment methods" 
ON public.payment_methods 
FOR DELETE 
USING (user_id = auth.uid());

-- Create indexes for better performance
CREATE INDEX idx_commission_settings_role ON public.commission_settings(role);
CREATE INDEX idx_commission_transactions_user_id ON public.commission_transactions(business_user_id);
CREATE INDEX idx_commission_transactions_status ON public.commission_transactions(payment_status);
CREATE INDEX idx_commission_transactions_created_at ON public.commission_transactions(created_at);
CREATE INDEX idx_payment_methods_user_id ON public.payment_methods(user_id);
CREATE INDEX idx_payment_methods_default ON public.payment_methods(user_id, is_default) WHERE is_default = true;

-- Create function to update updated_at timestamp
CREATE TRIGGER update_commission_settings_updated_at
  BEFORE UPDATE ON public.commission_settings
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_payment_methods_updated_at
  BEFORE UPDATE ON public.payment_methods
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create function to calculate commission
CREATE OR REPLACE FUNCTION public.calculate_commission(
  user_role user_role,
  transaction_amount DECIMAL(10,2)
) RETURNS DECIMAL(10,2)
LANGUAGE sql
STABLE
AS $$
  SELECT 
    ROUND((transaction_amount * (commission_rate / 100.0)), 2)
  FROM public.commission_settings 
  WHERE role = user_role AND is_active = true
  LIMIT 1;
$$;

-- Create function to get commission rate for a role
CREATE OR REPLACE FUNCTION public.get_commission_rate(user_role user_role)
RETURNS DECIMAL(5,2)
LANGUAGE sql
STABLE
AS $$
  SELECT commission_rate
  FROM public.commission_settings 
  WHERE role = user_role AND is_active = true
  LIMIT 1;
$$;