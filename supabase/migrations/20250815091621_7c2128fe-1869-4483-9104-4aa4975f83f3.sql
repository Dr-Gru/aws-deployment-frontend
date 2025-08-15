-- Check and create storage buckets if they don't exist
INSERT INTO storage.buckets (id, name, public) 
VALUES ('products', 'products', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public) 
VALUES ('services', 'services', true)
ON CONFLICT (id) DO NOTHING;

-- Ensure RLS policies exist for both buckets
-- Products bucket policies
CREATE POLICY IF NOT EXISTS "Public can view product images" 
ON storage.objects 
FOR SELECT 
TO public
USING (bucket_id = 'products');

CREATE POLICY IF NOT EXISTS "Authenticated users can upload product images" 
ON storage.objects 
FOR INSERT 
TO public
WITH CHECK (bucket_id = 'products' AND auth.role() = 'authenticated');

CREATE POLICY IF NOT EXISTS "Users can update their own product images" 
ON storage.objects 
FOR UPDATE 
TO public
USING (bucket_id = 'products' AND (storage.foldername(name))[1] = (auth.uid())::text);

CREATE POLICY IF NOT EXISTS "Users can delete their own product images" 
ON storage.objects 
FOR DELETE 
TO public
USING (bucket_id = 'products' AND (storage.foldername(name))[1] = (auth.uid())::text);

-- Services bucket policies  
CREATE POLICY IF NOT EXISTS "Public can view service images" 
ON storage.objects 
FOR SELECT 
TO public
USING (bucket_id = 'services');

CREATE POLICY IF NOT EXISTS "Authenticated users can upload service images" 
ON storage.objects 
FOR INSERT 
TO public
WITH CHECK (bucket_id = 'services' AND auth.role() = 'authenticated');

CREATE POLICY IF NOT EXISTS "Users can update their own service images" 
ON storage.objects 
FOR UPDATE 
TO public
USING (bucket_id = 'services' AND (storage.foldername(name))[1] = (auth.uid())::text);

CREATE POLICY IF NOT EXISTS "Users can delete their own service images" 
ON storage.objects 
FOR DELETE 
TO public
USING (bucket_id = 'services' AND (storage.foldername(name))[1] = (auth.uid())::text);