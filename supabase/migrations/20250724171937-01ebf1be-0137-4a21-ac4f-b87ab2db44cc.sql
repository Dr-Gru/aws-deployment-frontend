-- Update retailer@urembo.com role to retailer
UPDATE public.profiles 
SET role = 'retailer'::user_role 
WHERE email = 'retailer@urembo.com';

-- Update manufacturer@urembo.com role to manufacturer  
UPDATE public.profiles 
SET role = 'manufacturer'::user_role 
WHERE email = 'manufacturer@urembo.com';