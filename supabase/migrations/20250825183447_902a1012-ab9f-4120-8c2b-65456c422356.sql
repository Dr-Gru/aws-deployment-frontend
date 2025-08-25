-- Enhanced Audit Logging System
CREATE TABLE public.comprehensive_audit_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id),
  admin_id UUID REFERENCES public.profiles(id),
  action_type TEXT NOT NULL,
  action_category TEXT NOT NULL, -- 'user_management', 'business_operations', 'system_config', 'auth', 'content'
  action_description TEXT NOT NULL,
  target_user_id UUID REFERENCES public.profiles(id),
  target_resource_type TEXT, -- 'user', 'product', 'service', 'order', 'ticket'
  target_resource_id UUID,
  ip_address INET,
  user_agent TEXT,
  device_info JSONB DEFAULT '{}',
  geolocation JSONB DEFAULT '{}',
  session_id TEXT,
  page_route TEXT,
  severity_level TEXT DEFAULT 'info', -- 'info', 'warning', 'critical', 'security'
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create indexes for efficient querying
CREATE INDEX idx_audit_logs_user_id ON public.comprehensive_audit_logs(user_id);
CREATE INDEX idx_audit_logs_admin_id ON public.comprehensive_audit_logs(admin_id);
CREATE INDEX idx_audit_logs_action_type ON public.comprehensive_audit_logs(action_type);
CREATE INDEX idx_audit_logs_created_at ON public.comprehensive_audit_logs(created_at DESC);
CREATE INDEX idx_audit_logs_severity ON public.comprehensive_audit_logs(severity_level);
CREATE INDEX idx_audit_logs_ip_address ON public.comprehensive_audit_logs(ip_address);

-- Partner Deletion System
CREATE TABLE public.partner_deletion_requests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  partner_id UUID NOT NULL REFERENCES public.profiles(id),
  requested_by UUID NOT NULL REFERENCES public.profiles(id),
  deletion_type TEXT NOT NULL DEFAULT 'soft', -- 'soft', 'hard'
  reason TEXT NOT NULL,
  impact_assessment JSONB DEFAULT '{}',
  confirmation_steps JSONB DEFAULT '[]',
  status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'approved', 'rejected', 'completed'
  scheduled_deletion_at TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Session tracking for comprehensive audit
CREATE TABLE public.admin_sessions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.profiles(id),
  session_token TEXT NOT NULL UNIQUE,
  ip_address INET,
  user_agent TEXT,
  device_fingerprint TEXT,
  location_data JSONB DEFAULT '{}',
  login_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  last_activity TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  logout_at TIMESTAMP WITH TIME ZONE,
  is_active BOOLEAN NOT NULL DEFAULT true
);

-- Enable RLS
ALTER TABLE public.comprehensive_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.partner_deletion_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_sessions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for Audit Logs
CREATE POLICY "Admin can view all audit logs" 
ON public.comprehensive_audit_logs 
FOR SELECT 
USING (EXISTS (
  SELECT 1 FROM public.profiles 
  WHERE id = auth.uid() AND role = 'admin'::user_role
));

CREATE POLICY "System can create audit logs" 
ON public.comprehensive_audit_logs 
FOR INSERT 
WITH CHECK (true);

-- RLS Policies for Partner Deletion
CREATE POLICY "Admin can manage partner deletion requests" 
ON public.partner_deletion_requests 
FOR ALL 
USING (EXISTS (
  SELECT 1 FROM public.profiles 
  WHERE id = auth.uid() AND role = 'admin'::user_role
));

-- RLS Policies for Admin Sessions
CREATE POLICY "Admin can view all sessions" 
ON public.admin_sessions 
FOR SELECT 
USING (EXISTS (
  SELECT 1 FROM public.profiles 
  WHERE id = auth.uid() AND role = 'admin'::user_role
));

CREATE POLICY "Users can view their own sessions" 
ON public.admin_sessions 
FOR SELECT 
USING (user_id = auth.uid());

CREATE POLICY "System can manage sessions" 
ON public.admin_sessions 
FOR ALL 
USING (true);

-- Functions for audit logging
CREATE OR REPLACE FUNCTION public.log_admin_action(
  p_action_type TEXT,
  p_action_category TEXT,
  p_action_description TEXT,
  p_target_user_id UUID DEFAULT NULL,
  p_target_resource_type TEXT DEFAULT NULL,
  p_target_resource_id UUID DEFAULT NULL,
  p_ip_address INET DEFAULT NULL,
  p_user_agent TEXT DEFAULT NULL,
  p_device_info JSONB DEFAULT '{}',
  p_geolocation JSONB DEFAULT '{}',
  p_session_id TEXT DEFAULT NULL,
  p_page_route TEXT DEFAULT NULL,
  p_severity_level TEXT DEFAULT 'info',
  p_metadata JSONB DEFAULT '{}'
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  log_id UUID;
BEGIN
  INSERT INTO public.comprehensive_audit_logs (
    admin_id,
    action_type,
    action_category,
    action_description,
    target_user_id,
    target_resource_type,
    target_resource_id,
    ip_address,
    user_agent,
    device_info,
    geolocation,
    session_id,
    page_route,
    severity_level,
    metadata
  ) VALUES (
    auth.uid(),
    p_action_type,
    p_action_category,
    p_action_description,
    p_target_user_id,
    p_target_resource_type,
    p_target_resource_id,
    p_ip_address,
    p_user_agent,
    p_device_info,
    p_geolocation,
    p_session_id,
    p_page_route,
    p_severity_level,
    p_metadata
  ) RETURNING id INTO log_id;
  
  RETURN log_id;
END;
$$;

-- Function for partner deletion with comprehensive audit
CREATE OR REPLACE FUNCTION public.delete_partner(
  p_partner_id UUID,
  p_deletion_type TEXT DEFAULT 'soft',
  p_reason TEXT DEFAULT 'Admin deletion'
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  partner_profile RECORD;
  products_count INTEGER;
  services_count INTEGER;
  orders_count INTEGER;
BEGIN
  -- Check if caller is admin
  IF NOT EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role = 'admin'::user_role
  ) THEN
    RAISE EXCEPTION 'Only admins can delete partners';
  END IF;
  
  -- Get partner info for audit
  SELECT * INTO partner_profile 
  FROM public.profiles 
  WHERE id = p_partner_id;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Partner not found';
  END IF;
  
  -- Count affected resources
  SELECT COUNT(*) INTO products_count 
  FROM public.products 
  WHERE (retailer_id = p_partner_id OR vendor_id = p_partner_id) AND is_active = true;
  
  SELECT COUNT(*) INTO services_count 
  FROM public.services 
  WHERE vendor_id = p_partner_id AND is_active = true;
  
  SELECT COUNT(*) INTO orders_count 
  FROM public.orders 
  WHERE (user_id = p_partner_id OR retailer_id = p_partner_id);
  
  -- Log the deletion action
  PERFORM public.log_admin_action(
    'PARTNER_DELETION',
    'business_operations',
    CASE 
      WHEN p_deletion_type = 'hard' THEN 'Hard deleted partner: ' || partner_profile.business_name
      ELSE 'Soft deleted partner: ' || partner_profile.business_name
    END,
    p_partner_id,
    'partner',
    p_partner_id,
    NULL,
    NULL,
    '{}',
    '{}',
    NULL,
    '/admin/system-management',
    'critical',
    jsonb_build_object(
      'deletion_type', p_deletion_type,
      'reason', p_reason,
      'affected_products', products_count,
      'affected_services', services_count,
      'affected_orders', orders_count,
      'partner_role', partner_profile.role,
      'partner_email', partner_profile.email
    )
  );
  
  IF p_deletion_type = 'hard' THEN
    -- Hard delete: Remove all data
    DELETE FROM public.products WHERE retailer_id = p_partner_id OR vendor_id = p_partner_id;
    DELETE FROM public.services WHERE vendor_id = p_partner_id;
    DELETE FROM public.profiles WHERE id = p_partner_id;
  ELSE
    -- Soft delete: Hide products and services, suspend account
    UPDATE public.products 
    SET is_active = false, updated_at = now() 
    WHERE (retailer_id = p_partner_id OR vendor_id = p_partner_id);
    
    UPDATE public.services 
    SET is_active = false, updated_at = now() 
    WHERE vendor_id = p_partner_id;
    
    UPDATE public.profiles 
    SET is_suspended = true, 
        suspension_reason = 'Partner deleted: ' || p_reason,
        suspended_at = now(), 
        suspended_by = auth.uid(),
        updated_at = now()
    WHERE id = p_partner_id;
  END IF;
  
  RETURN TRUE;
END;
$$;

-- Update timestamp trigger for deletion requests
CREATE TRIGGER update_partner_deletion_requests_updated_at
  BEFORE UPDATE ON public.partner_deletion_requests
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();