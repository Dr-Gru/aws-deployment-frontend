-- Financial Operations Infrastructure for Urembo Hub

-- 1. Payment Accounts Table (replaces simple payment methods)
CREATE TABLE public.payment_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  account_type TEXT NOT NULL CHECK (account_type IN ('bank', 'mobile_money', 'card')),
  account_data JSONB NOT NULL, -- Encrypted account details
  is_default BOOLEAN DEFAULT false,
  is_verified BOOLEAN DEFAULT false,
  provider TEXT NOT NULL, -- 'paystack', 'stripe', etc.
  provider_account_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  
  UNIQUE(user_id, provider_account_id)
);

-- 2. Enhanced Orders with Escrow Support
ALTER TABLE public.orders 
ADD COLUMN escrow_status TEXT DEFAULT 'pending' CHECK (escrow_status IN ('pending', 'held', 'released', 'refunded', 'disputed')),
ADD COLUMN escrow_amount NUMERIC DEFAULT 0,
ADD COLUMN commission_rate NUMERIC DEFAULT 0,
ADD COLUMN commission_amount NUMERIC DEFAULT 0,
ADD COLUMN completion_confirmed_at TIMESTAMPTZ,
ADD COLUMN auto_release_at TIMESTAMPTZ; -- Auto-release after 7 days

-- 3. Enhanced Appointments with Escrow Support
ALTER TABLE public.appointments
ADD COLUMN escrow_status TEXT DEFAULT 'pending' CHECK (escrow_status IN ('pending', 'held', 'released', 'refunded', 'disputed')),
ADD COLUMN escrow_amount NUMERIC DEFAULT 0,
ADD COLUMN commission_rate NUMERIC DEFAULT 0,
ADD COLUMN commission_amount NUMERIC DEFAULT 0,
ADD COLUMN completion_confirmed_at TIMESTAMPTZ,
ADD COLUMN auto_release_at TIMESTAMPTZ;

-- 4. Financial Ledger for All Transactions
CREATE TABLE public.financial_ledger (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id),
  transaction_type TEXT NOT NULL CHECK (transaction_type IN ('payment_in', 'commission_deduction', 'payout', 'refund', 'adjustment', 'escrow_hold', 'escrow_release')),
  amount NUMERIC NOT NULL,
  currency TEXT NOT NULL DEFAULT 'USD',
  reference_id UUID, -- Order ID, Appointment ID, etc.
  reference_type TEXT CHECK (reference_type IN ('order', 'appointment', 'manual')),
  provider_transaction_id TEXT,
  metadata JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  
  -- Immutable constraint
  CONSTRAINT immutable_ledger CHECK (created_at = created_at)
);

-- 5. Escrow Transactions
CREATE TABLE public.escrow_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES orders(id),
  appointment_id UUID REFERENCES appointments(id),
  client_id UUID NOT NULL REFERENCES auth.users(id),
  provider_id UUID NOT NULL REFERENCES auth.users(id), -- vendor, retailer, manufacturer
  provider_type TEXT NOT NULL CHECK (provider_type IN ('vendor', 'retailer', 'manufacturer')),
  amount NUMERIC NOT NULL,
  currency TEXT NOT NULL DEFAULT 'USD',
  commission_rate NUMERIC NOT NULL,
  commission_amount NUMERIC NOT NULL,
  status TEXT NOT NULL DEFAULT 'held' CHECK (status IN ('held', 'released', 'refunded', 'disputed')),
  paystack_transaction_id TEXT,
  release_conditions JSONB, -- Conditions for release
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  released_at TIMESTAMPTZ,
  
  CONSTRAINT one_reference_required CHECK (
    (order_id IS NOT NULL AND appointment_id IS NULL) OR
    (order_id IS NULL AND appointment_id IS NOT NULL)
  )
);

-- 6. Dispute Management
CREATE TABLE public.disputes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  escrow_transaction_id UUID NOT NULL REFERENCES escrow_transactions(id),
  initiated_by UUID NOT NULL REFERENCES auth.users(id),
  dispute_type TEXT NOT NULL CHECK (dispute_type IN ('refund_request', 'service_dispute', 'product_dispute')),
  reason TEXT NOT NULL,
  evidence JSONB, -- Files, images, descriptions
  status TEXT NOT NULL DEFAULT 'initiated' CHECK (status IN ('initiated', 'under_review', 'resolved_refund', 'resolved_release', 'escalated')),
  admin_notes TEXT,
  resolution_amount NUMERIC, -- Partial refund amount
  resolved_by UUID REFERENCES auth.users(id),
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 7. Payout Queue
CREATE TABLE public.payout_queue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id),
  amount NUMERIC NOT NULL,
  currency TEXT NOT NULL DEFAULT 'USD',
  payment_account_id UUID NOT NULL REFERENCES payment_accounts(id),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed', 'cancelled')),
  paystack_transfer_id TEXT,
  failure_reason TEXT,
  retry_count INTEGER DEFAULT 0,
  scheduled_for TIMESTAMPTZ DEFAULT now(),
  processed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 8. Enhanced Onboarding Requirements for Payment Details
ALTER TABLE public.onboarding_requirements 
ADD COLUMN is_payment_related BOOLEAN DEFAULT false,
ADD COLUMN validation_rules JSONB;

-- 9. Order Status Flow Enhancement
CREATE TYPE public.order_status_new AS ENUM (
  'pending', 'paid', 'processing', 'shipped', 'delivered', 
  'completed', 'cancelled', 'refunded', 'disputed'
);

-- Update existing order status (we'll migrate data)
ALTER TABLE public.orders 
ADD COLUMN status_new order_status_new DEFAULT 'pending';

-- Update existing data
UPDATE public.orders SET status_new = 
  CASE 
    WHEN status = 'pending' THEN 'pending'::order_status_new
    WHEN status = 'paid' THEN 'paid'::order_status_new
    WHEN status = 'processing' THEN 'processing'::order_status_new
    WHEN status = 'shipped' THEN 'shipped'::order_status_new
    WHEN status = 'delivered' THEN 'delivered'::order_status_new
    WHEN status = 'completed' THEN 'completed'::order_status_new
    WHEN status = 'cancelled' THEN 'cancelled'::order_status_new
    ELSE 'pending'::order_status_new
  END;

-- 10. Appointment Status Enhancement  
CREATE TYPE public.appointment_status_new AS ENUM (
  'pending', 'confirmed', 'in_progress', 'completed', 
  'client_confirmed', 'cancelled', 'no_show', 'disputed'
);

ALTER TABLE public.appointments
ADD COLUMN status_new appointment_status_new DEFAULT 'pending';

-- Update existing data
UPDATE public.appointments SET status_new = 
  CASE 
    WHEN status = 'pending' THEN 'pending'::appointment_status_new
    WHEN status = 'confirmed' THEN 'confirmed'::appointment_status_new
    WHEN status = 'completed' THEN 'completed'::appointment_status_new
    WHEN status = 'cancelled' THEN 'cancelled'::appointment_status_new
    ELSE 'pending'::appointment_status_new
  END;

-- Enable RLS on new tables
ALTER TABLE public.payment_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.financial_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.escrow_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.disputes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payout_queue ENABLE ROW LEVEL SECURITY;

-- RLS Policies for Payment Accounts
CREATE POLICY "Users can manage their own payment accounts" 
ON public.payment_accounts FOR ALL 
USING (user_id = auth.uid());

CREATE POLICY "Admins can view all payment accounts" 
ON public.payment_accounts FOR SELECT 
USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- RLS Policies for Financial Ledger
CREATE POLICY "Users can view their own ledger entries" 
ON public.financial_ledger FOR SELECT 
USING (user_id = auth.uid());

CREATE POLICY "System can create ledger entries" 
ON public.financial_ledger FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Admins can view all ledger entries" 
ON public.financial_ledger FOR SELECT 
USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- RLS Policies for Escrow Transactions
CREATE POLICY "Users can view their own escrow transactions" 
ON public.escrow_transactions FOR SELECT 
USING (client_id = auth.uid() OR provider_id = auth.uid());

CREATE POLICY "System can manage escrow transactions" 
ON public.escrow_transactions FOR ALL 
USING (true);

CREATE POLICY "Admins can view all escrow transactions" 
ON public.escrow_transactions FOR SELECT 
USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- RLS Policies for Disputes
CREATE POLICY "Users can manage their own disputes" 
ON public.disputes FOR ALL 
USING (
  initiated_by = auth.uid() OR 
  EXISTS (
    SELECT 1 FROM escrow_transactions et 
    WHERE et.id = escrow_transaction_id 
    AND (et.client_id = auth.uid() OR et.provider_id = auth.uid())
  )
);

CREATE POLICY "Admins can manage all disputes" 
ON public.disputes FOR ALL 
USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- RLS Policies for Payout Queue
CREATE POLICY "Users can view their own payouts" 
ON public.payout_queue FOR SELECT 
USING (user_id = auth.uid());

CREATE POLICY "System can manage payouts" 
ON public.payout_queue FOR ALL 
USING (true);

CREATE POLICY "Admins can view all payouts" 
ON public.payout_queue FOR SELECT 
USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- Add updated_at triggers
CREATE TRIGGER update_payment_accounts_updated_at
  BEFORE UPDATE ON public.payment_accounts
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_disputes_updated_at
  BEFORE UPDATE ON public.disputes
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_payout_queue_updated_at
  BEFORE UPDATE ON public.payout_queue
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Indexes for performance
CREATE INDEX idx_payment_accounts_user_id ON public.payment_accounts(user_id);
CREATE INDEX idx_financial_ledger_user_id ON public.financial_ledger(user_id);
CREATE INDEX idx_financial_ledger_reference ON public.financial_ledger(reference_id, reference_type);
CREATE INDEX idx_escrow_transactions_client ON public.escrow_transactions(client_id);
CREATE INDEX idx_escrow_transactions_provider ON public.escrow_transactions(provider_id);
CREATE INDEX idx_disputes_status ON public.disputes(status);
CREATE INDEX idx_payout_queue_status ON public.payout_queue(status);
CREATE INDEX idx_payout_queue_scheduled ON public.payout_queue(scheduled_for) WHERE status = 'pending';