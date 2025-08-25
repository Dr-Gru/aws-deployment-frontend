-- Create ticket categories table
CREATE TABLE public.ticket_categories (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  color TEXT DEFAULT '#6366f1',
  icon TEXT DEFAULT 'ticket',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create tickets table
CREATE TABLE public.tickets (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  ticket_number TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category_id UUID REFERENCES public.ticket_categories(id),
  priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'pending_client', 'resolved', 'closed')),
  created_by UUID NOT NULL,
  assigned_to UUID,
  client_id UUID,
  order_id UUID,
  appointment_id UUID,
  tags TEXT[] DEFAULT '{}',
  metadata JSONB DEFAULT '{}',
  resolved_at TIMESTAMP WITH TIME ZONE,
  closed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create ticket responses table
CREATE TABLE public.ticket_responses (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  ticket_id UUID NOT NULL REFERENCES public.tickets(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  message TEXT NOT NULL,
  is_internal BOOLEAN NOT NULL DEFAULT false,
  attachments JSONB DEFAULT '[]',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create staff assignments table
CREATE TABLE public.staff_assignments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  role TEXT NOT NULL,
  permissions JSONB NOT NULL DEFAULT '{}',
  assigned_by UUID NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, role)
);

-- Create audit logs table for role changes
CREATE TABLE public.role_audit_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  action TEXT NOT NULL,
  old_data JSONB,
  new_data JSONB,
  changed_by UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.ticket_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ticket_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.role_audit_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies for ticket_categories
CREATE POLICY "Everyone can view active ticket categories" 
ON public.ticket_categories 
FOR SELECT 
USING (is_active = true);

CREATE POLICY "Admin can manage ticket categories" 
ON public.ticket_categories 
FOR ALL 
USING (EXISTS (
  SELECT 1 FROM public.profiles 
  WHERE id = auth.uid() AND role = 'admin'
));

-- RLS Policies for tickets
CREATE POLICY "Users can view their own tickets" 
ON public.tickets 
FOR SELECT 
USING (
  created_by = auth.uid() OR 
  client_id = auth.uid() OR
  assigned_to = auth.uid() OR
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role = 'admin'
  ) OR
  EXISTS (
    SELECT 1 FROM public.staff_assignments sa
    WHERE sa.user_id = auth.uid() AND sa.is_active = true 
    AND (sa.role = 'support' OR sa.role = 'business_dev')
  )
);

CREATE POLICY "Users can create tickets" 
ON public.tickets 
FOR INSERT 
WITH CHECK (created_by = auth.uid());

CREATE POLICY "Staff can update assigned tickets" 
ON public.tickets 
FOR UPDATE 
USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role = 'admin'
  ) OR
  assigned_to = auth.uid() OR
  EXISTS (
    SELECT 1 FROM public.staff_assignments sa
    WHERE sa.user_id = auth.uid() AND sa.is_active = true 
    AND (sa.role = 'support' OR sa.role = 'business_dev')
  )
);

-- RLS Policies for ticket_responses
CREATE POLICY "Users can view ticket responses they have access to" 
ON public.ticket_responses 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.tickets t
    WHERE t.id = ticket_responses.ticket_id 
    AND (
      t.created_by = auth.uid() OR 
      t.client_id = auth.uid() OR
      t.assigned_to = auth.uid() OR
      EXISTS (
        SELECT 1 FROM public.profiles 
        WHERE id = auth.uid() AND role = 'admin'
      ) OR
      EXISTS (
        SELECT 1 FROM public.staff_assignments sa
        WHERE sa.user_id = auth.uid() AND sa.is_active = true 
        AND (sa.role = 'support' OR sa.role = 'business_dev')
      )
    )
  )
);

CREATE POLICY "Users can create responses to tickets they have access to" 
ON public.ticket_responses 
FOR INSERT 
WITH CHECK (
  user_id = auth.uid() AND
  EXISTS (
    SELECT 1 FROM public.tickets t
    WHERE t.id = ticket_responses.ticket_id 
    AND (
      t.created_by = auth.uid() OR 
      t.client_id = auth.uid() OR
      t.assigned_to = auth.uid() OR
      EXISTS (
        SELECT 1 FROM public.profiles 
        WHERE id = auth.uid() AND role = 'admin'
      ) OR
      EXISTS (
        SELECT 1 FROM public.staff_assignments sa
        WHERE sa.user_id = auth.uid() AND sa.is_active = true 
        AND (sa.role = 'support' OR sa.role = 'business_dev')
      )
    )
  )
);

-- RLS Policies for staff_assignments
CREATE POLICY "Admin can manage staff assignments" 
ON public.staff_assignments 
FOR ALL 
USING (EXISTS (
  SELECT 1 FROM public.profiles 
  WHERE id = auth.uid() AND role = 'admin'
));

CREATE POLICY "Users can view their own staff assignments" 
ON public.staff_assignments 
FOR SELECT 
USING (user_id = auth.uid());

-- RLS Policies for role_audit_logs
CREATE POLICY "Admin can view audit logs" 
ON public.role_audit_logs 
FOR SELECT 
USING (EXISTS (
  SELECT 1 FROM public.profiles 
  WHERE id = auth.uid() AND role = 'admin'
));

CREATE POLICY "Admin can create audit logs" 
ON public.role_audit_logs 
FOR INSERT 
WITH CHECK (changed_by = auth.uid());

-- Create function to generate ticket numbers
CREATE OR REPLACE FUNCTION public.generate_ticket_number()
RETURNS TEXT AS $$
BEGIN
  RETURN 'TKT-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' || LPAD(FLOOR(RANDOM() * 10000)::TEXT, 4, '0');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to auto-generate ticket numbers
CREATE OR REPLACE FUNCTION public.set_ticket_number()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.ticket_number IS NULL OR NEW.ticket_number = '' THEN
    NEW.ticket_number := public.generate_ticket_number();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER set_ticket_number_trigger
  BEFORE INSERT ON public.tickets
  FOR EACH ROW EXECUTE FUNCTION public.set_ticket_number();

-- Create function to check if user has staff role
CREATE OR REPLACE FUNCTION public.has_staff_role(user_id UUID, staff_role TEXT)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.staff_assignments sa
    WHERE sa.user_id = has_staff_role.user_id 
    AND sa.role = staff_role 
    AND sa.is_active = true
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- Insert default ticket categories
INSERT INTO public.ticket_categories (name, description, color, icon) VALUES
('Technical Support', 'Technical issues and bugs', '#ef4444', 'bug'),
('Account Issues', 'Account and profile related problems', '#f59e0b', 'user'),
('Payment Issues', 'Payment and billing problems', '#10b981', 'credit-card'),
('Business Verification', 'Business verification and approval', '#3b82f6', 'shield-check'),
('Order Issues', 'Order and delivery problems', '#8b5cf6', 'package'),
('Feature Request', 'New feature suggestions', '#06b6d4', 'lightbulb'),
('General Inquiry', 'General questions and inquiries', '#6b7280', 'help-circle');

-- Create triggers for updated_at columns
CREATE TRIGGER update_ticket_categories_updated_at
  BEFORE UPDATE ON public.ticket_categories
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_tickets_updated_at
  BEFORE UPDATE ON public.tickets
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_ticket_responses_updated_at
  BEFORE UPDATE ON public.ticket_responses
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_staff_assignments_updated_at
  BEFORE UPDATE ON public.staff_assignments
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();