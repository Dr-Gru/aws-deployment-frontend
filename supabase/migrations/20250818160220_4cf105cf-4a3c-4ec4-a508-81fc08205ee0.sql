-- Create vendor_transactions table for vendor earnings tracking
CREATE TABLE IF NOT EXISTS public.vendor_transactions (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  vendor_id uuid NOT NULL,
  booking_id uuid NULL,
  order_id uuid NULL,
  amount numeric NOT NULL,
  commission_amount numeric NOT NULL DEFAULT 0,
  net_amount numeric NOT NULL,
  created_at timestamp with time zone NULL DEFAULT now(),
  updated_at timestamp with time zone NULL DEFAULT now(),
  currency text NOT NULL DEFAULT 'USD'::text,
  status text NOT NULL DEFAULT 'pending'::text,
  transaction_type text NOT NULL DEFAULT 'service'::text
);

-- Enable RLS
ALTER TABLE public.vendor_transactions ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for vendor_transactions
CREATE POLICY "Vendors can view their own transactions" 
ON public.vendor_transactions 
FOR SELECT 
USING (vendor_id = auth.uid());

CREATE POLICY "System can create vendor transactions" 
ON public.vendor_transactions 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "System can update vendor transactions" 
ON public.vendor_transactions 
FOR UPDATE 
USING (true);

-- Add trigger for updated_at
CREATE TRIGGER update_vendor_transactions_updated_at
BEFORE UPDATE ON public.vendor_transactions
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Enable realtime for vendor dashboard tables
ALTER publication supabase_realtime ADD TABLE vendor_transactions;
ALTER publication supabase_realtime ADD TABLE service_appointments;
ALTER publication supabase_realtime ADD TABLE services;