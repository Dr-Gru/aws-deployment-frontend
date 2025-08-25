-- Create live session messages table for real-time chat
CREATE TABLE public.live_session_messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id UUID NOT NULL,
  user_id UUID NOT NULL,
  message TEXT NOT NULL,
  message_type TEXT NOT NULL DEFAULT 'text',
  is_deleted BOOLEAN NOT NULL DEFAULT false,
  is_flagged BOOLEAN NOT NULL DEFAULT false,
  moderation_reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create live session analytics table for comprehensive metrics
CREATE TABLE public.live_session_analytics (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id UUID NOT NULL,
  metric_type TEXT NOT NULL,
  metric_value NUMERIC NOT NULL DEFAULT 0,
  additional_data JSONB DEFAULT '{}',
  recorded_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create live session participants table for tracking viewers
CREATE TABLE public.live_session_participants (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id UUID NOT NULL,
  user_id UUID,
  participant_type TEXT NOT NULL DEFAULT 'viewer',
  joined_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  left_at TIMESTAMP WITH TIME ZONE,
  watch_duration_seconds INTEGER DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true
);

-- Create live session products table for featured products during sessions
CREATE TABLE public.live_session_products (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id UUID NOT NULL,
  product_id UUID NOT NULL,
  featured_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  spotlight_duration_seconds INTEGER DEFAULT 0,
  discount_percentage NUMERIC DEFAULT 0,
  clicks INTEGER DEFAULT 0,
  cart_additions INTEGER DEFAULT 0,
  is_currently_featured BOOLEAN NOT NULL DEFAULT false
);

-- Add moderation fields to live_shopping_sessions table
ALTER TABLE public.live_shopping_sessions 
ADD COLUMN IF NOT EXISTS chat_mode TEXT DEFAULT 'open',
ADD COLUMN IF NOT EXISTS agora_channel_name TEXT,
ADD COLUMN IF NOT EXISTS agora_token TEXT,
ADD COLUMN IF NOT EXISTS concurrent_viewers INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS peak_viewers INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS total_messages INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS total_sales NUMERIC DEFAULT 0,
ADD COLUMN IF NOT EXISTS session_analytics JSONB DEFAULT '{}';

-- Enable RLS on new tables
ALTER TABLE public.live_session_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.live_session_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.live_session_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.live_session_products ENABLE ROW LEVEL SECURITY;

-- RLS policies for live_session_messages
CREATE POLICY "Users can view messages in sessions they participate in"
ON public.live_session_messages FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.live_session_participants lsp
    WHERE lsp.session_id = live_session_messages.session_id 
    AND lsp.user_id = auth.uid()
  ) OR
  EXISTS (
    SELECT 1 FROM public.live_shopping_sessions lss
    WHERE lss.id = live_session_messages.session_id 
    AND lss.retailer_id = auth.uid()
  )
);

CREATE POLICY "Users can create messages in sessions they participate in"
ON public.live_session_messages FOR INSERT
WITH CHECK (
  user_id = auth.uid() AND
  EXISTS (
    SELECT 1 FROM public.live_session_participants lsp
    WHERE lsp.session_id = live_session_messages.session_id 
    AND lsp.user_id = auth.uid()
    AND lsp.is_active = true
  )
);

CREATE POLICY "Retailers can moderate messages in their sessions"
ON public.live_session_messages FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.live_shopping_sessions lss
    WHERE lss.id = live_session_messages.session_id 
    AND lss.retailer_id = auth.uid()
  )
);

-- RLS policies for live_session_analytics
CREATE POLICY "Retailers can view analytics for their sessions"
ON public.live_session_analytics FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.live_shopping_sessions lss
    WHERE lss.id = live_session_analytics.session_id 
    AND lss.retailer_id = auth.uid()
  ) OR
  EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND p.role = 'admin'
  )
);

CREATE POLICY "System can insert analytics"
ON public.live_session_analytics FOR INSERT
WITH CHECK (true);

-- RLS policies for live_session_participants
CREATE POLICY "Users can view participants in sessions they join"
ON public.live_session_participants FOR SELECT
USING (
  user_id = auth.uid() OR
  EXISTS (
    SELECT 1 FROM public.live_shopping_sessions lss
    WHERE lss.id = live_session_participants.session_id 
    AND lss.retailer_id = auth.uid()
  )
);

CREATE POLICY "Users can join sessions as participants"
ON public.live_session_participants FOR INSERT
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own participation"
ON public.live_session_participants FOR UPDATE
USING (user_id = auth.uid());

-- RLS policies for live_session_products
CREATE POLICY "Everyone can view featured products in active sessions"
ON public.live_session_products FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.live_shopping_sessions lss
    WHERE lss.id = live_session_products.session_id 
    AND lss.status IN ('live', 'scheduled')
  )
);

CREATE POLICY "Retailers can manage products in their sessions"
ON public.live_session_products FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.live_shopping_sessions lss
    WHERE lss.id = live_session_products.session_id 
    AND lss.retailer_id = auth.uid()
  )
);

-- Add indexes for performance
CREATE INDEX idx_live_session_messages_session_id ON public.live_session_messages(session_id);
CREATE INDEX idx_live_session_messages_created_at ON public.live_session_messages(created_at);
CREATE INDEX idx_live_session_analytics_session_id ON public.live_session_analytics(session_id);
CREATE INDEX idx_live_session_analytics_metric_type ON public.live_session_analytics(metric_type);
CREATE INDEX idx_live_session_participants_session_id ON public.live_session_participants(session_id);
CREATE INDEX idx_live_session_participants_user_id ON public.live_session_participants(user_id);
CREATE INDEX idx_live_session_products_session_id ON public.live_session_products(session_id);