-- Add dual CTA columns to cms_banners table
ALTER TABLE cms_banners 
ADD COLUMN cta_text_2 TEXT,
ADD COLUMN cta_link_2 TEXT;