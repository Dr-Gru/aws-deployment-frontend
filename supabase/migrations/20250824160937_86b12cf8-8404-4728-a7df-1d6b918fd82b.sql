-- Enable real-time updates for cms_settings table
ALTER TABLE cms_settings REPLICA IDENTITY FULL;

-- Add cms_settings table to the supabase_realtime publication
ALTER PUBLICATION supabase_realtime ADD TABLE cms_settings;