-- Create wishlist table for users to save products and services
CREATE TABLE public.wishlist (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    item_id UUID NOT NULL,
    item_type TEXT NOT NULL CHECK (item_type IN ('product', 'service')),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE(user_id, item_id, item_type)
);

-- Enable RLS
ALTER TABLE public.wishlist ENABLE ROW LEVEL SECURITY;

-- Create policies for wishlist
CREATE POLICY "Users can view their own wishlist items"
ON public.wishlist
FOR SELECT
USING (user_id = auth.uid());

CREATE POLICY "Users can insert their own wishlist items"
ON public.wishlist
FOR INSERT
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete their own wishlist items"
ON public.wishlist
FOR DELETE
USING (user_id = auth.uid());

-- Create indexes for better performance
CREATE INDEX idx_wishlist_user_id ON public.wishlist(user_id);
CREATE INDEX idx_wishlist_item_id ON public.wishlist(item_id);
CREATE INDEX idx_wishlist_item_type ON public.wishlist(item_type);