-- Create comprehensive vendor payout + escrow schema (fixed casting)

-- Add missing columns to orders table for escrow flow
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS vendor_id uuid;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS service_id uuid;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS completed_at timestamp with time zone;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS confirmed_at timestamp with time zone;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS disputed_at timestamp with time zone;

-- Create new escrow status enum
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'order_status_escrow') THEN
        CREATE TYPE order_status_escrow AS ENUM (
            'pending',
            'in_progress', 
            'completed_by_vendor',
            'confirmed_by_client',
            'disputed',
            'paid_out'
        );
    END IF;
END $$;

-- First drop the default, then alter the column type, then set new default
ALTER TABLE public.orders ALTER COLUMN escrow_status DROP DEFAULT;
ALTER TABLE public.orders ALTER COLUMN escrow_status TYPE order_status_escrow USING 
  CASE 
    WHEN escrow_status = 'pending' THEN 'pending'::order_status_escrow
    ELSE 'pending'::order_status_escrow 
  END;
ALTER TABLE public.orders ALTER COLUMN escrow_status SET DEFAULT 'pending'::order_status_escrow;

-- Create payouts table for audit logging
CREATE TABLE IF NOT EXISTS public.payouts (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    vendor_id uuid NOT NULL,
    amount numeric(12,2) NOT NULL,
    commission numeric(12,2) NOT NULL,
    status text NOT NULL CHECK (status IN ('pending','processing','completed','failed')) DEFAULT 'pending',
    paystack_transaction_id text,
    paystack_response jsonb DEFAULT '{}',
    released_at timestamp with time zone,
    created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Create disputes table  
CREATE TABLE IF NOT EXISTS public.order_disputes (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    client_id uuid NOT NULL,
    vendor_id uuid NOT NULL,
    reason text NOT NULL,
    status text NOT NULL CHECK (status IN ('open','resolved_vendor','resolved_client','cancelled')) DEFAULT 'open',
    admin_notes text,
    evidence jsonb DEFAULT '{}',
    created_at timestamp with time zone NOT NULL DEFAULT now(),
    resolved_at timestamp with time zone
);

-- Create dynamic roles table
CREATE TABLE IF NOT EXISTS public.user_roles_dynamic (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text UNIQUE NOT NULL,
    description text,
    permissions jsonb DEFAULT '{}',
    created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Create user_role_assignments junction table
CREATE TABLE IF NOT EXISTS public.user_role_assignments (
    user_id uuid NOT NULL,
    role_id uuid NOT NULL REFERENCES public.user_roles_dynamic(id) ON DELETE CASCADE,
    assigned_at timestamp with time zone NOT NULL DEFAULT now(),
    assigned_by uuid,
    PRIMARY KEY (user_id, role_id)
);

-- Create notifications table for audit and tracking
CREATE TABLE IF NOT EXISTS public.notification_logs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL,
    order_id uuid REFERENCES public.orders(id) ON DELETE CASCADE,
    channel text NOT NULL CHECK (channel IN ('email','whatsapp','sms')),
    type text NOT NULL CHECK (type IN ('service_complete','service_confirm','payout_release','dispute_open','dispute_resolved','auto_release_reminder')),
    payload jsonb DEFAULT '{}',
    sent_at timestamp with time zone,
    failed_at timestamp with time zone,
    error_message text,
    created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Create vendor commission settings table
CREATE TABLE IF NOT EXISTS public.vendor_commission_settings (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    vendor_id uuid NOT NULL UNIQUE,
    commission_rate numeric(5,2) NOT NULL DEFAULT 10.00,
    auto_release_hours integer NOT NULL DEFAULT 48,
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamp with time zone NOT NULL DEFAULT now(),
    updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Insert default roles
INSERT INTO public.user_roles_dynamic (name, description, permissions) VALUES 
('admin', 'Platform administrator with full access', '{"all": true}'),
('vendor', 'Service provider', '{"services": "manage_own", "orders": "view_own"}'),
('client', 'Service consumer', '{"orders": "manage_own", "reviews": "create"}'),
('support', 'Customer support staff', '{"disputes": "manage", "orders": "view_all"}'),
('business_dev', 'Business development team', '{"vendors": "view", "reports": "view"}')
ON CONFLICT (name) DO NOTHING;

-- Enable RLS on all new tables
ALTER TABLE public.payouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_disputes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles_dynamic ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_role_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notification_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vendor_commission_settings ENABLE ROW LEVEL SECURITY;

-- RLS Policies for payouts
CREATE POLICY "Vendors can view their own payouts" ON public.payouts
FOR SELECT USING (vendor_id = auth.uid());

CREATE POLICY "Admins can view all payouts" ON public.payouts
FOR SELECT USING (EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role = 'admin'
));

CREATE POLICY "System can manage payouts" ON public.payouts
FOR ALL USING (true);

-- RLS Policies for disputes
CREATE POLICY "Users can view related disputes" ON public.order_disputes
FOR SELECT USING (
    client_id = auth.uid() OR 
    vendor_id = auth.uid() OR
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin'))
);

CREATE POLICY "Clients can create disputes" ON public.order_disputes
FOR INSERT WITH CHECK (client_id = auth.uid());

CREATE POLICY "Support and admin can manage disputes" ON public.order_disputes
FOR ALL USING (EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role IN ('admin')
));

-- RLS Policies for roles
CREATE POLICY "Everyone can view roles" ON public.user_roles_dynamic
FOR SELECT USING (true);

CREATE POLICY "Admins can manage roles" ON public.user_roles_dynamic
FOR ALL USING (EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role = 'admin'
));

-- RLS Policies for user role assignments
CREATE POLICY "Users can view their own role assignments" ON public.user_role_assignments
FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Admins can manage user role assignments" ON public.user_role_assignments
FOR ALL USING (EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role = 'admin'
));

-- RLS Policies for notifications
CREATE POLICY "Users can view their own notifications" ON public.notification_logs
FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "System can manage notifications" ON public.notification_logs
FOR ALL USING (true);

-- RLS Policies for vendor commission settings
CREATE POLICY "Vendors can view their own commission settings" ON public.vendor_commission_settings
FOR SELECT USING (vendor_id = auth.uid());

CREATE POLICY "Vendors can update their own commission settings" ON public.vendor_commission_settings
FOR UPDATE USING (vendor_id = auth.uid());

CREATE POLICY "Admins can manage all commission settings" ON public.vendor_commission_settings
FOR ALL USING (EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role = 'admin'
));

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_payouts_vendor_id ON public.payouts(vendor_id);
CREATE INDEX IF NOT EXISTS idx_payouts_order_id ON public.payouts(order_id);
CREATE INDEX IF NOT EXISTS idx_order_disputes_order_id ON public.order_disputes(order_id);
CREATE INDEX IF NOT EXISTS idx_order_disputes_status ON public.order_disputes(status);
CREATE INDEX IF NOT EXISTS idx_notification_logs_user_id ON public.notification_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_notification_logs_type ON public.notification_logs(type);
CREATE INDEX IF NOT EXISTS idx_orders_escrow_status ON public.orders(escrow_status);
CREATE INDEX IF NOT EXISTS idx_orders_completed_at ON public.orders(completed_at);
CREATE INDEX IF NOT EXISTS idx_orders_vendor_id ON public.orders(vendor_id);
CREATE INDEX IF NOT EXISTS idx_vendor_commission_settings_vendor_id ON public.vendor_commission_settings(vendor_id);