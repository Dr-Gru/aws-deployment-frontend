-- Create restock_requests table for manufacturer-retailer restock flow
CREATE TABLE public.restock_requests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  retailer_id UUID NOT NULL,
  manufacturer_id UUID NOT NULL,
  product_id UUID NOT NULL REFERENCES public.products(id),
  requested_quantity INTEGER NOT NULL DEFAULT 1,
  approved_quantity INTEGER DEFAULT NULL,
  unit_price NUMERIC,
  total_amount NUMERIC,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'fulfilled', 'rejected')),
  request_notes TEXT,
  admin_notes TEXT,
  requested_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  responded_at TIMESTAMP WITH TIME ZONE,
  fulfilled_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on restock_requests
ALTER TABLE public.restock_requests ENABLE ROW LEVEL SECURITY;

-- Create policies for restock_requests
CREATE POLICY "Retailers can create restock requests"
ON public.restock_requests
FOR INSERT
WITH CHECK (retailer_id = auth.uid());

CREATE POLICY "Retailers can view their restock requests"
ON public.restock_requests
FOR SELECT
USING (retailer_id = auth.uid());

CREATE POLICY "Manufacturers can view requests for their products"
ON public.restock_requests
FOR SELECT
USING (manufacturer_id = auth.uid());

CREATE POLICY "Manufacturers can update requests for their products"
ON public.restock_requests
FOR UPDATE
USING (manufacturer_id = auth.uid());

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_restock_requests_updated_at
BEFORE UPDATE ON public.restock_requests
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Add index for efficient querying
CREATE INDEX idx_restock_requests_retailer ON public.restock_requests(retailer_id);
CREATE INDEX idx_restock_requests_manufacturer ON public.restock_requests(manufacturer_id);
CREATE INDEX idx_restock_requests_product ON public.restock_requests(product_id);
CREATE INDEX idx_restock_requests_status ON public.restock_requests(status);

-- Update products table to add manufacturer_id for better relationship tracking
ALTER TABLE public.products ADD COLUMN manufacturer_id UUID;

-- Create index for manufacturer products
CREATE INDEX idx_products_manufacturer ON public.products(manufacturer_id);

-- Update the bulk upload template to include category mapping
-- This will be handled in the frontend code