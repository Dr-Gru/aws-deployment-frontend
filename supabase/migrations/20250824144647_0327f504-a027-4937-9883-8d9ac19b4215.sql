-- Create currencies table with ISO 4217 standard codes
CREATE TABLE public.currencies (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  code TEXT UNIQUE NOT NULL CHECK (length(code) = 3),
  name TEXT NOT NULL,
  symbol TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS for currencies table
ALTER TABLE public.currencies ENABLE ROW LEVEL SECURITY;

-- Create policies for currencies
CREATE POLICY "Everyone can view currencies" 
ON public.currencies FOR SELECT 
USING (true);

CREATE POLICY "Admin can manage currencies" 
ON public.currencies FOR ALL 
USING (EXISTS (
  SELECT 1 FROM public.profiles 
  WHERE id = auth.uid() AND role = 'admin'::user_role
));

-- Insert major world currencies including Paystack-supported ones
INSERT INTO public.currencies (code, name, symbol) VALUES 
  -- Major global currencies
  ('USD', 'US Dollar', '$'),
  ('EUR', 'Euro', '€'),
  ('GBP', 'British Pound', '£'),
  ('JPY', 'Japanese Yen', '¥'),
  ('CHF', 'Swiss Franc', 'CHF'),
  ('CAD', 'Canadian Dollar', 'C$'),
  ('AUD', 'Australian Dollar', 'A$'),
  ('CNY', 'Chinese Yuan', '¥'),
  
  -- African currencies (Paystack supported)
  ('NGN', 'Nigerian Naira', '₦'),
  ('GHS', 'Ghanaian Cedi', '₵'),
  ('ZAR', 'South African Rand', 'R'),
  ('KES', 'Kenyan Shilling', 'KSh'),
  ('EGP', 'Egyptian Pound', 'E£'),
  ('MAD', 'Moroccan Dirham', 'DH'),
  ('UGX', 'Ugandan Shilling', 'USh'),
  ('TZS', 'Tanzanian Shilling', 'TSh'),
  ('RWF', 'Rwandan Franc', 'RF'),
  ('ETB', 'Ethiopian Birr', 'Br'),
  ('XOF', 'West African CFA Franc', 'CFA'),
  ('XAF', 'Central African CFA Franc', 'FCFA'),
  
  -- Asian currencies
  ('INR', 'Indian Rupee', '₹'),
  ('KRW', 'South Korean Won', '₩'),
  ('SGD', 'Singapore Dollar', 'S$'),
  ('HKD', 'Hong Kong Dollar', 'HK$'),
  ('THB', 'Thai Baht', '฿'),
  ('MYR', 'Malaysian Ringgit', 'RM'),
  ('IDR', 'Indonesian Rupiah', 'Rp'),
  ('PHP', 'Philippine Peso', '₱'),
  ('VND', 'Vietnamese Dong', '₫'),
  ('PKR', 'Pakistani Rupee', '₨'),
  ('BDT', 'Bangladeshi Taka', '৳'),
  ('LKR', 'Sri Lankan Rupee', 'Rs'),
  
  -- Middle Eastern currencies
  ('AED', 'UAE Dirham', 'د.إ'),
  ('SAR', 'Saudi Riyal', '﷼'),
  ('QAR', 'Qatari Riyal', 'QR'),
  ('KWD', 'Kuwaiti Dinar', 'KD'),
  ('BHD', 'Bahraini Dinar', 'BD'),
  ('OMR', 'Omani Rial', 'OMR'),
  ('JOD', 'Jordanian Dinar', 'JD'),
  ('LBP', 'Lebanese Pound', 'L£'),
  ('ILS', 'Israeli Shekel', '₪'),
  ('TRY', 'Turkish Lira', '₺'),
  
  -- European currencies
  ('NOK', 'Norwegian Krone', 'kr'),
  ('SEK', 'Swedish Krona', 'kr'),
  ('DKK', 'Danish Krone', 'kr'),
  ('PLN', 'Polish Zloty', 'zł'),
  ('CZK', 'Czech Koruna', 'Kč'),
  ('HUF', 'Hungarian Forint', 'Ft'),
  ('RON', 'Romanian Leu', 'lei'),
  ('BGN', 'Bulgarian Lev', 'лв'),
  ('HRK', 'Croatian Kuna', 'kn'),
  ('RUB', 'Russian Ruble', '₽'),
  ('UAH', 'Ukrainian Hryvnia', '₴'),
  
  -- Latin American currencies
  ('BRL', 'Brazilian Real', 'R$'),
  ('MXN', 'Mexican Peso', '$'),
  ('ARS', 'Argentine Peso', '$'),
  ('CLP', 'Chilean Peso', '$'),
  ('COP', 'Colombian Peso', '$'),
  ('PEN', 'Peruvian Sol', 'S/'),
  ('UYU', 'Uruguayan Peso', '$U'),
  ('PYG', 'Paraguayan Guarani', '₲'),
  ('BOB', 'Bolivian Boliviano', 'Bs'),
  ('VES', 'Venezuelan Bolívar', 'Bs.S'),
  
  -- Other currencies
  ('NZD', 'New Zealand Dollar', 'NZ$')
ON CONFLICT (code) DO NOTHING;

-- Add default currency setting to cms_settings if it doesn't exist
INSERT INTO public.cms_settings (setting_key, setting_value, setting_type, description, is_active)
VALUES (
  'default_currency', 
  'USD', 
  'currency', 
  'Default currency for the platform',
  true
) ON CONFLICT (setting_key) DO NOTHING;

-- Create updated_at trigger for currencies table
CREATE TRIGGER update_currencies_updated_at
  BEFORE UPDATE ON public.currencies
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();