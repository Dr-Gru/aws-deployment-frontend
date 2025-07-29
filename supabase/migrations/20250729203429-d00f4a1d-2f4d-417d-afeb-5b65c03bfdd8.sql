-- Check existing storage policies
SELECT pol.polname, pol.polrelid::regclass as table_name, pol.polcmd, pol.polqual, pol.polwithcheck 
FROM pg_policy pol 
WHERE pol.polrelid = 'storage.objects'::regclass;

-- Fix storage policies for onboarding file uploads
-- Allow users to upload files to the cms-assets bucket

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can upload onboarding files" ON storage.objects;
DROP POLICY IF EXISTS "Users can view onboarding files" ON storage.objects;
DROP POLICY IF EXISTS "Users can update their onboarding files" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their onboarding files" ON storage.objects;

-- Create comprehensive storage policies for the cms-assets bucket
CREATE POLICY "Anyone can view cms-assets" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'cms-assets');

CREATE POLICY "Authenticated users can upload to cms-assets" 
ON storage.objects 
FOR INSERT 
WITH CHECK (
  bucket_id = 'cms-assets' 
  AND auth.role() = 'authenticated'
);

CREATE POLICY "Users can update their own files in cms-assets" 
ON storage.objects 
FOR UPDATE 
USING (
  bucket_id = 'cms-assets' 
  AND (owner = auth.uid() OR auth.role() = 'service_role')
)
WITH CHECK (
  bucket_id = 'cms-assets'
);

CREATE POLICY "Users can delete their own files in cms-assets" 
ON storage.objects 
FOR DELETE 
USING (
  bucket_id = 'cms-assets' 
  AND (owner = auth.uid() OR auth.role() = 'service_role')
);

-- Also ensure we have proper policies for the bucket itself
CREATE POLICY IF NOT EXISTS "Anyone can view cms-assets bucket" 
ON storage.buckets 
FOR SELECT 
USING (id = 'cms-assets');

-- Check if policies were created successfully
SELECT pol.polname, pol.polcmd, pol.polqual 
FROM pg_policy pol 
WHERE pol.polrelid = 'storage.objects'::regclass 
AND pol.polname LIKE '%cms-assets%';