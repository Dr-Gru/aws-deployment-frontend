-- Create flash sales table
CREATE TABLE public.flash_sales (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  partner_id UUID NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  start_date TIMESTAMP WITH TIME ZONE NOT NULL,
  end_date TIMESTAMP WITH TIME ZONE NOT NULL,
  discount_type TEXT NOT NULL CHECK (discount_type IN ('percentage', 'fixed')),
  discount_value NUMERIC NOT NULL CHECK (discount_value > 0),
  stock_limit INTEGER,
  stock_remaining INTEGER,
  max_per_customer INTEGER DEFAULT 1,
  is_featured BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  image_url TEXT,
  position INTEGER DEFAULT 0,
  created_by UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'expired', 'cancelled')),
  currency TEXT NOT NULL DEFAULT 'USD'
);

-- Create flash sale requests table for admin proposals
CREATE TABLE public.flash_sale_requests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  admin_id UUID NOT NULL,
  partner_id UUID NOT NULL,
  product_id UUID,
  service_id UUID,
  proposed_title TEXT NOT NULL,
  proposed_description TEXT,
  proposed_discount_type TEXT NOT NULL CHECK (proposed_discount_type IN ('percentage', 'fixed')),
  proposed_discount_value NUMERIC NOT NULL CHECK (proposed_discount_value > 0),
  proposed_start_date TIMESTAMP WITH TIME ZONE NOT NULL,
  proposed_end_date TIMESTAMP WITH TIME ZONE NOT NULL,
  proposed_stock_limit INTEGER,
  admin_notes TEXT,
  partner_response TEXT,
  partner_notes TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'declined', 'modified')),
  responded_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  flash_sale_id UUID REFERENCES public.flash_sales(id)
);

-- Create flash sale items table to link sales with products/services
CREATE TABLE public.flash_sale_items (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  flash_sale_id UUID NOT NULL REFERENCES public.flash_sales(id) ON DELETE CASCADE,
  product_id UUID,
  service_id UUID,
  original_price NUMERIC NOT NULL,
  sale_price NUMERIC NOT NULL,
  quantity_sold INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  CONSTRAINT flash_sale_items_product_or_service CHECK (
    (product_id IS NOT NULL AND service_id IS NULL) OR 
    (product_id IS NULL AND service_id IS NOT NULL)
  )
);

-- Create partner flash sale preferences table
CREATE TABLE public.partner_flash_sale_preferences (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  partner_id UUID NOT NULL,
  auto_approve_threshold NUMERIC DEFAULT 25.00,
  categories_opted_in TEXT[] DEFAULT '{}',
  seasonal_participation BOOLEAN DEFAULT true,
  min_notice_hours INTEGER DEFAULT 24,
  max_discount_percentage NUMERIC DEFAULT 50.00,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(partner_id)
);

-- Enable RLS
ALTER TABLE public.flash_sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.flash_sale_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.flash_sale_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.partner_flash_sale_preferences ENABLE ROW LEVEL SECURITY;

-- RLS Policies for flash_sales
CREATE POLICY "Everyone can view active flash sales" ON public.flash_sales
  FOR SELECT USING (is_active = true AND status = 'active');

CREATE POLICY "Partners can manage their own flash sales" ON public.flash_sales
  FOR ALL USING (partner_id = auth.uid());

CREATE POLICY "Admins can view all flash sales" ON public.flash_sales
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- RLS Policies for flash_sale_requests
CREATE POLICY "Admins can manage flash sale requests" ON public.flash_sale_requests
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Partners can view and respond to their requests" ON public.flash_sale_requests
  FOR SELECT USING (partner_id = auth.uid());

CREATE POLICY "Partners can update their request responses" ON public.flash_sale_requests
  FOR UPDATE USING (
    partner_id = auth.uid() AND 
    status IN ('pending', 'modified')
  );

-- RLS Policies for flash_sale_items
CREATE POLICY "Everyone can view flash sale items for active sales" ON public.flash_sale_items
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.flash_sales fs 
      WHERE fs.id = flash_sale_items.flash_sale_id 
      AND fs.is_active = true 
      AND fs.status = 'active'
    )
  );

CREATE POLICY "Partners can manage their flash sale items" ON public.flash_sale_items
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.flash_sales fs 
      WHERE fs.id = flash_sale_items.flash_sale_id 
      AND fs.partner_id = auth.uid()
    )
  );

CREATE POLICY "Admins can view all flash sale items" ON public.flash_sale_items
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- RLS Policies for partner_flash_sale_preferences
CREATE POLICY "Partners can manage their own preferences" ON public.partner_flash_sale_preferences
  FOR ALL USING (partner_id = auth.uid());

CREATE POLICY "Admins can view all partner preferences" ON public.partner_flash_sale_preferences
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Create indexes for performance
CREATE INDEX idx_flash_sales_partner_id ON public.flash_sales (partner_id);
CREATE INDEX idx_flash_sales_dates ON public.flash_sales (start_date, end_date);
CREATE INDEX idx_flash_sales_status ON public.flash_sales (status, is_active);
CREATE INDEX idx_flash_sale_requests_partner ON public.flash_sale_requests (partner_id, status);
CREATE INDEX idx_flash_sale_items_flash_sale ON public.flash_sale_items (flash_sale_id);

-- Create triggers for updated_at
CREATE TRIGGER update_flash_sales_updated_at
  BEFORE UPDATE ON public.flash_sales
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_flash_sale_requests_updated_at
  BEFORE UPDATE ON public.flash_sale_requests
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_flash_sale_items_updated_at
  BEFORE UPDATE ON public.flash_sale_items
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_partner_flash_sale_preferences_updated_at
  BEFORE UPDATE ON public.partner_flash_sale_preferences
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();