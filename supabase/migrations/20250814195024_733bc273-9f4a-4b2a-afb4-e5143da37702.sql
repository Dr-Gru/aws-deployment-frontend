-- Allow retailers to view manufacturer profiles for B2B restock functionality
CREATE POLICY "Retailers can view manufacturer profiles for restock" 
ON public.profiles 
FOR SELECT 
USING (
  role = 'manufacturer' AND 
  EXISTS (
    SELECT 1 FROM public.profiles requester 
    WHERE requester.id = auth.uid() 
    AND requester.role = 'retailer'
  )
);