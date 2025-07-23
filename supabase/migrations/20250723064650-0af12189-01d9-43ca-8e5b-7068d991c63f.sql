-- First, let's clean up the existing profiles that don't have corresponding auth users
DELETE FROM profiles WHERE id IN (
  '11111111-1111-1111-1111-111111111111',
  '22222222-2222-2222-2222-222222222222', 
  '33333333-3333-3333-3333-333333333333',
  '44444444-4444-4444-4444-444444444444',
  '55555555-5555-5555-5555-555555555555'
);

-- Note: We cannot directly create auth.users records via SQL migration
-- The user will need to sign up through the app interface
-- But we can ensure the trigger function works properly for when they do sign up

-- Let's also make sure we have a manufacturer option in our profiles table
-- The enum was already updated in the previous migration