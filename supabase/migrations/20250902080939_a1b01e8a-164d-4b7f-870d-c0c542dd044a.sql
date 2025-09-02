-- Order Tracking Infrastructure
-- Create shipments table for tracking third-party deliveries
CREATE TABLE public.shipments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  shipment_number TEXT NOT NULL UNIQUE,
  delivery_partner TEXT NOT NULL CHECK (delivery_partner IN ('dhl', 'glovo', 'pickup_mtaani', 'self_delivery')),
  tracking_number TEXT,
  estimated_delivery_date TIMESTAMP WITH TIME ZONE,
  actual_delivery_date TIMESTAMP WITH TIME ZONE,
  delivery_address JSONB,
  delivery_notes TEXT,
  created_by UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create shipment status tracking
CREATE TYPE public.shipment_status AS ENUM ('pending', 'dispatched', 'in_transit', 'out_for_delivery', 'delivered', 'failed_delivery', 'returned');

CREATE TABLE public.shipment_status_updates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  shipment_id UUID NOT NULL REFERENCES public.shipments(id) ON DELETE CASCADE,
  status public.shipment_status NOT NULL,
  previous_status public.shipment_status,
  notes TEXT,
  location TEXT,
  updated_by UUID NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  metadata JSONB DEFAULT '{}'::jsonb
);

-- Create ticket audit log table
CREATE TABLE public.ticket_audit_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  ticket_id UUID NOT NULL REFERENCES public.tickets(id) ON DELETE CASCADE,
  action_type TEXT NOT NULL CHECK (action_type IN ('created', 'assigned', 'status_changed', 'replied', 'resolved', 'closed', 'reopened')),
  previous_value TEXT,
  new_value TEXT,
  performed_by UUID NOT NULL,
  performed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  metadata JSONB DEFAULT '{}'::jsonb
);

-- Create ticket conversations table for threaded messaging
CREATE TABLE public.ticket_conversations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  ticket_id UUID NOT NULL REFERENCES public.tickets(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  attachments JSONB DEFAULT '[]'::jsonb,
  is_internal BOOLEAN NOT NULL DEFAULT false,
  created_by UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add missing columns to tickets table for enhanced workflow
ALTER TABLE public.tickets 
ADD COLUMN IF NOT EXISTS last_activity_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
ADD COLUMN IF NOT EXISTS escalated_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS due_date TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS satisfaction_rating INTEGER CHECK (satisfaction_rating >= 1 AND satisfaction_rating <= 5),
ADD COLUMN IF NOT EXISTS feedback TEXT;

-- Enable RLS on new tables
ALTER TABLE public.shipments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shipment_status_updates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ticket_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ticket_conversations ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for shipments
CREATE POLICY "Users can view shipments for their orders" ON public.shipments
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.orders o 
    WHERE o.id = shipments.order_id 
    AND (o.user_id = auth.uid() OR o.client_id = auth.uid() OR o.retailer_id = auth.uid() OR o.vendor_id = auth.uid() OR o.manufacturer_id = auth.uid())
  )
);

CREATE POLICY "Business users can manage their shipments" ON public.shipments
FOR ALL USING (
  EXISTS (
    SELECT 1 FROM public.orders o 
    WHERE o.id = shipments.order_id 
    AND (o.retailer_id = auth.uid() OR o.vendor_id = auth.uid() OR o.manufacturer_id = auth.uid())
  )
);

CREATE POLICY "Admins can manage all shipments" ON public.shipments
FOR ALL USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Create RLS policies for shipment status updates
CREATE POLICY "Users can view status updates for their shipments" ON public.shipment_status_updates
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.shipments s
    JOIN public.orders o ON s.order_id = o.id
    WHERE s.id = shipment_status_updates.shipment_id
    AND (o.user_id = auth.uid() OR o.client_id = auth.uid() OR o.retailer_id = auth.uid() OR o.vendor_id = auth.uid() OR o.manufacturer_id = auth.uid())
  )
);

CREATE POLICY "Business users can create status updates" ON public.shipment_status_updates
FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.shipments s
    JOIN public.orders o ON s.order_id = o.id
    WHERE s.id = shipment_status_updates.shipment_id
    AND (o.retailer_id = auth.uid() OR o.vendor_id = auth.uid() OR o.manufacturer_id = auth.uid())
  )
);

CREATE POLICY "Admins can manage all status updates" ON public.shipment_status_updates
FOR ALL USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Create RLS policies for ticket audit logs
CREATE POLICY "Users can view audit logs for their tickets" ON public.ticket_audit_logs
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.tickets t
    WHERE t.id = ticket_audit_logs.ticket_id
    AND (t.created_by = auth.uid() OR t.client_id = auth.uid() OR t.assigned_to = auth.uid())
  )
  OR EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  OR EXISTS (
    SELECT 1 FROM public.staff_assignments sa
    WHERE sa.user_id = auth.uid() AND sa.is_active = true 
    AND (sa.role = 'support' OR sa.role = 'business_dev')
  )
);

CREATE POLICY "System can create audit logs" ON public.ticket_audit_logs
FOR INSERT WITH CHECK (true);

-- Create RLS policies for ticket conversations
CREATE POLICY "Users can view conversations for their tickets" ON public.ticket_conversations
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.tickets t
    WHERE t.id = ticket_conversations.ticket_id
    AND (t.created_by = auth.uid() OR t.client_id = auth.uid() OR t.assigned_to = auth.uid())
  )
  OR EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  OR EXISTS (
    SELECT 1 FROM public.staff_assignments sa
    WHERE sa.user_id = auth.uid() AND sa.is_active = true 
    AND (sa.role = 'support' OR sa.role = 'business_dev')
  )
);

CREATE POLICY "Users can create messages in tickets they have access to" ON public.ticket_conversations
FOR INSERT WITH CHECK (
  created_by = auth.uid() AND
  EXISTS (
    SELECT 1 FROM public.tickets t
    WHERE t.id = ticket_conversations.ticket_id
    AND (t.created_by = auth.uid() OR t.client_id = auth.uid() OR t.assigned_to = auth.uid())
  )
  OR EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  OR EXISTS (
    SELECT 1 FROM public.staff_assignments sa
    WHERE sa.user_id = auth.uid() AND sa.is_active = true 
    AND (sa.role = 'support' OR sa.role = 'business_dev')
  )
);

-- Create functions for generating shipment numbers
CREATE OR REPLACE FUNCTION public.generate_shipment_number()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
BEGIN
  RETURN 'SHP-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' || LPAD(FLOOR(RANDOM() * 10000)::TEXT, 4, '0');
END;
$$;

-- Create trigger to auto-generate shipment numbers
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

CREATE TRIGGER set_shipment_number_trigger
  BEFORE INSERT ON public.shipments
  FOR EACH ROW
  EXECUTE FUNCTION public.set_shipment_number();

-- Create trigger to update ticket last_activity_at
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

CREATE TRIGGER update_ticket_activity_trigger
  AFTER INSERT ON public.ticket_conversations
  FOR EACH ROW
  EXECUTE FUNCTION public.update_ticket_activity();

-- Create indexes for performance
CREATE INDEX idx_shipments_order_id ON public.shipments(order_id);
CREATE INDEX idx_shipment_status_updates_shipment_id ON public.shipment_status_updates(shipment_id);
CREATE INDEX idx_shipment_status_updates_status ON public.shipment_status_updates(status);
CREATE INDEX idx_ticket_audit_logs_ticket_id ON public.ticket_audit_logs(ticket_id);
CREATE INDEX idx_ticket_conversations_ticket_id ON public.ticket_conversations(ticket_id);
CREATE INDEX idx_tickets_last_activity_at ON public.tickets(last_activity_at);

-- Add updated_at trigger to new tables
CREATE TRIGGER update_shipments_updated_at
  BEFORE UPDATE ON public.shipments
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_ticket_conversations_updated_at
  BEFORE UPDATE ON public.ticket_conversations
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();