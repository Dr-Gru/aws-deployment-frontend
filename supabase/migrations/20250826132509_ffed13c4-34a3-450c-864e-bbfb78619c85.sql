-- Create promotional cards table for CMS-managed homepage ads
CREATE TABLE public.cms_promotional_cards (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  subtitle TEXT,
  description TEXT,
  image_url TEXT NOT NULL,
  cta_text TEXT,
  cta_link TEXT,
  background_color TEXT DEFAULT '#ffffff',
  text_color TEXT DEFAULT '#000000',
  position INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.cms_promotional_cards ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Admin can manage promotional cards" 
ON public.cms_promotional_cards 
FOR ALL 
USING (EXISTS (
  SELECT 1 FROM public.profiles 
  WHERE id = auth.uid() AND role = 'admin'::user_role
));

CREATE POLICY "Everyone can view active promotional cards" 
ON public.cms_promotional_cards 
FOR SELECT 
USING (is_active = true);

-- Create trigger for updated_at
CREATE TRIGGER update_cms_promotional_cards_updated_at
  BEFORE UPDATE ON public.cms_promotional_cards
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();