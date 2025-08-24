-- Update M-Pesa to use KSH (correct currency code for Kenyan Shillings)
UPDATE payment_provider_settings 
SET supported_currencies = '{KSH}'
WHERE provider = 'mpesa';