-- Remove RLS policies that require authentication since we removed auth
-- Disable RLS on categories and books tables to allow public access
ALTER TABLE public.categories DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.books DISABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view all categories" ON public.categories;
DROP POLICY IF EXISTS "Users can insert categories" ON public.categories;
DROP POLICY IF EXISTS "Users can update categories" ON public.categories;
DROP POLICY IF EXISTS "Users can delete categories" ON public.categories;

DROP POLICY IF EXISTS "Users can view all books" ON public.books;
DROP POLICY IF EXISTS "Users can insert books" ON public.books;
DROP POLICY IF EXISTS "Users can update books" ON public.books;
DROP POLICY IF EXISTS "Users can delete books" ON public.books;

-- Since we removed authentication, allow public access to categories and books
-- Enable RLS but with policies that allow all operations
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.books ENABLE ROW LEVEL SECURITY;

-- Create permissive policies for categories
CREATE POLICY "Allow all operations on categories" ON public.categories
FOR ALL USING (true) WITH CHECK (true);

-- Create permissive policies for books
CREATE POLICY "Allow all operations on books" ON public.books
FOR ALL USING (true) WITH CHECK (true);
