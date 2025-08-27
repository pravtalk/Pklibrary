-- Fix the file_type check constraint to match the application code
-- The current constraint only allows 'pdf' and 'drive_link' but the app uses 'pdf', 'drive', and 'link'

-- Drop the existing constraint
ALTER TABLE public.books DROP CONSTRAINT IF EXISTS books_file_type_check;

-- Add the new constraint with the correct values
ALTER TABLE public.books ADD CONSTRAINT books_file_type_check 
  CHECK (file_type IN ('pdf', 'drive', 'link'));
