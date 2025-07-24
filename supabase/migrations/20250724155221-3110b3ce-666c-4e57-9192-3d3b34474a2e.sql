-- Create services table for vendors
CREATE TABLE public.services (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  vendor_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  duration_minutes INTEGER NOT NULL DEFAULT 60,
  price NUMERIC NOT NULL,
  currency TEXT NOT NULL DEFAULT 'USD',
  category TEXT,
  image_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create staff table for vendor teams
CREATE TABLE public.staff (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  vendor_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  specialties TEXT[],
  bio TEXT,
  image_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create appointments table for service bookings
CREATE TABLE public.appointments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  client_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  vendor_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  service_id UUID NOT NULL REFERENCES public.services(id) ON DELETE CASCADE,
  staff_id UUID REFERENCES public.staff(id) ON DELETE SET NULL,
  appointment_date TIMESTAMP WITH TIME ZONE NOT NULL,
  duration_minutes INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  total_amount NUMERIC NOT NULL,
  currency TEXT NOT NULL DEFAULT 'USD',
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create service reviews table
CREATE TABLE public.service_reviews (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  appointment_id UUID NOT NULL REFERENCES public.appointments(id) ON DELETE CASCADE,
  client_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  vendor_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  service_id UUID NOT NULL REFERENCES public.services(id) ON DELETE CASCADE,
  staff_id UUID REFERENCES public.staff(id) ON DELETE SET NULL,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  review_text TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Update products table to be retailer-specific (rename vendor_id to retailer_id for clarity)
ALTER TABLE public.products RENAME COLUMN vendor_id TO retailer_id;

-- Create live_shopping_sessions table for retailers
CREATE TABLE public.live_shopping_sessions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  retailer_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  scheduled_start TIMESTAMP WITH TIME ZONE NOT NULL,
  actual_start TIMESTAMP WITH TIME ZONE,
  actual_end TIMESTAMP WITH TIME ZONE,
  status TEXT NOT NULL DEFAULT 'scheduled',
  max_viewers INTEGER DEFAULT 100,
  product_ids UUID[],
  stream_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all new tables
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.live_shopping_sessions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for services
CREATE POLICY "Everyone can view active services" 
ON public.services FOR SELECT 
USING (is_active = true);

CREATE POLICY "Vendors can manage their services" 
ON public.services FOR ALL 
USING (vendor_id = auth.uid());

-- RLS Policies for staff
CREATE POLICY "Everyone can view active staff" 
ON public.staff FOR SELECT 
USING (is_active = true);

CREATE POLICY "Vendors can manage their staff" 
ON public.staff FOR ALL 
USING (vendor_id = auth.uid());

-- RLS Policies for appointments
CREATE POLICY "Users can view their appointments" 
ON public.appointments FOR SELECT 
USING (client_id = auth.uid() OR vendor_id = auth.uid());

CREATE POLICY "Clients can create appointments" 
ON public.appointments FOR INSERT 
WITH CHECK (client_id = auth.uid());

CREATE POLICY "Vendors can update their appointments" 
ON public.appointments FOR UPDATE 
USING (vendor_id = auth.uid());

-- RLS Policies for service reviews
CREATE POLICY "Everyone can view service reviews" 
ON public.service_reviews FOR SELECT 
USING (true);

CREATE POLICY "Clients can create reviews for their completed appointments" 
ON public.service_reviews FOR INSERT 
WITH CHECK (client_id = auth.uid());

-- RLS Policies for live shopping sessions
CREATE POLICY "Everyone can view live sessions" 
ON public.live_shopping_sessions FOR SELECT 
USING (true);

CREATE POLICY "Retailers can manage their live sessions" 
ON public.live_shopping_sessions FOR ALL 
USING (retailer_id = auth.uid());

-- Update products RLS policies to use retailer_id
DROP POLICY IF EXISTS "Vendors can insert their products" ON public.products;
DROP POLICY IF EXISTS "Vendors can manage their products" ON public.products;

CREATE POLICY "Retailers can insert their products" 
ON public.products FOR INSERT 
WITH CHECK (retailer_id = auth.uid());

CREATE POLICY "Retailers can manage their products" 
ON public.products FOR ALL 
USING (retailer_id = auth.uid());

-- Create triggers for updated_at
CREATE TRIGGER update_services_updated_at
  BEFORE UPDATE ON public.services
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_staff_updated_at
  BEFORE UPDATE ON public.staff
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_appointments_updated_at
  BEFORE UPDATE ON public.appointments
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_live_shopping_sessions_updated_at
  BEFORE UPDATE ON public.live_shopping_sessions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();