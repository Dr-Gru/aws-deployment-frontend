-- Create storage bucket for product images
INSERT INTO storage.buckets (id, name, public) 
VALUES ('products', 'products', true);

-- Create storage policies for product images
CREATE POLICY "Public can view product images" ON storage.objects 
FOR SELECT USING (bucket_id = 'products');

CREATE POLICY "Vendors can upload product images" ON storage.objects 
FOR INSERT WITH CHECK (
  bucket_id = 'products' AND 
  (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Vendors can update their product images" ON storage.objects 
FOR UPDATE USING (
  bucket_id = 'products' AND 
  (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Vendors can delete their product images" ON storage.objects 
FOR DELETE USING (
  bucket_id = 'products' AND 
  (storage.foldername(name))[1] = auth.uid()::text
);