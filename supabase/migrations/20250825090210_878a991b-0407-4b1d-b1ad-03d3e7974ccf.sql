-- Disable all payment providers except Paystack
UPDATE public.payment_provider_settings 
SET is_active = false 
WHERE provider != 'paystack';

-- Ensure Paystack is active and properly configured
UPDATE public.payment_provider_settings 
SET 
  is_active = true,
  supported_currencies = ARRAY['NGN', 'USD', 'GHS', 'KSH'],
  configuration = jsonb_build_object(
    'name', 'Paystack',
    'description', 'Cards, Bank transfers, Mobile money',
    'test_mode', true
  )
WHERE provider = 'paystack';