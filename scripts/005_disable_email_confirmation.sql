-- Disable email confirmation for new users
UPDATE auth.users SET email_confirmed_at = NOW() WHERE email_confirmed_at IS NULL;

-- This setting needs to be configured in Supabase dashboard:
-- Go to Authentication > Settings > Email Confirmation = Disabled
-- Or use Supabase CLI: supabase settings update --auth-email-confirm-changes=false
