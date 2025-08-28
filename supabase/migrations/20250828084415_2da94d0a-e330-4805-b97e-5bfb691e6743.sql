-- Fix RLS policies for tables that need them
-- Add RLS policies for payout_requests table
CREATE POLICY "Users can view their own payout requests" ON public.payout_requests
FOR SELECT
USING (user_id = auth.uid());

CREATE POLICY "Users can create their own payout requests" ON public.payout_requests
FOR INSERT
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Admins can manage all payout requests" ON public.payout_requests
FOR ALL
USING (EXISTS (
  SELECT 1 FROM public.profiles 
  WHERE id = auth.uid() AND role = 'admin'::user_role
));

-- Create notification system tables
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'info',
  read BOOLEAN NOT NULL DEFAULT false,
  action_url TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS for notifications
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for notifications
CREATE POLICY "Users can view their own notifications" ON public.notifications
FOR SELECT
USING (user_id = auth.uid());

CREATE POLICY "System can create notifications" ON public.notifications
FOR INSERT
WITH CHECK (true);

CREATE POLICY "Users can update their own notifications" ON public.notifications
FOR UPDATE
USING (user_id = auth.uid());

-- Add trigger for notifications updated_at
CREATE TRIGGER update_notifications_updated_at
BEFORE UPDATE ON public.notifications
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create real-time subscription for notifications
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;

-- Fix search path for existing functions
ALTER FUNCTION public.update_user_onboarding_status(uuid, onboarding_status, text, text) SET search_path = 'public';
ALTER FUNCTION public.generate_b2b_order_number() SET search_path = 'public';
ALTER FUNCTION public.set_b2b_order_number() SET search_path = 'public';
ALTER FUNCTION public.set_product_created_by_role() SET search_path = 'public';
ALTER FUNCTION public.suspend_business(uuid, text) SET search_path = 'public';
ALTER FUNCTION public.reinstate_business(uuid) SET search_path = 'public';
ALTER FUNCTION public.handle_appointment_status_change() SET search_path = 'public';
ALTER FUNCTION public.delete_partner(uuid, text, text) SET search_path = 'public';