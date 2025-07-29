-- Enable real-time updates for the profiles table
ALTER TABLE public.profiles REPLICA IDENTITY FULL;

-- Add the profiles table to the realtime publication
ALTER publication supabase_realtime ADD TABLE public.profiles;