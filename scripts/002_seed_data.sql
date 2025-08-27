-- Insert default categories
INSERT INTO public.categories (name, description) VALUES
  ('Programming', 'Software development and programming languages'),
  ('Software Engineering', 'Software architecture and engineering practices'),
  ('UX Design', 'User experience and interface design'),
  ('AI & ML', 'Artificial intelligence and machine learning'),
  ('Web Development', 'Frontend and backend web development'),
  ('Computer Science', 'Computer science fundamentals and algorithms')
ON CONFLICT (name) DO NOTHING;

-- Insert sample books
INSERT INTO public.books (title, author, description, category_id, pages, rating, cover_url, file_url, file_type, is_new) 
SELECT 
  'The Art of Clean Code',
  'Robert C. Martin',
  'A comprehensive guide to writing maintainable and elegant code.',
  c.id,
  464,
  4.8,
  '/clean-code-book-cover.png',
  'https://example.com/clean-code.pdf',
  'pdf',
  true
FROM public.categories c WHERE c.name = 'Programming'
ON CONFLICT DO NOTHING;

INSERT INTO public.books (title, author, description, category_id, pages, rating, cover_url, file_url, file_type, is_new) 
SELECT 
  'Design Patterns',
  'Gang of Four',
  'Essential patterns for object-oriented software design.',
  c.id,
  395,
  4.6,
  '/design-patterns-book-cover.png',
  'https://example.com/design-patterns.pdf',
  'pdf',
  false
FROM public.categories c WHERE c.name = 'Software Engineering'
ON CONFLICT DO NOTHING;

INSERT INTO public.books (title, author, description, category_id, pages, rating, cover_url, file_url, file_type, is_new) 
SELECT 
  'The Psychology of Design',
  'Don Norman',
  'Understanding how users interact with digital interfaces.',
  c.id,
  368,
  4.9,
  '/psychology-design-book-cover.png',
  'https://example.com/psychology-design.pdf',
  'pdf',
  true
FROM public.categories c WHERE c.name = 'UX Design'
ON CONFLICT DO NOTHING;

INSERT INTO public.books (title, author, description, category_id, pages, rating, cover_url, file_url, file_type, is_new) 
SELECT 
  'Machine Learning Fundamentals',
  'Andrew Ng',
  'A practical introduction to machine learning algorithms.',
  c.id,
  512,
  4.7,
  '/machine-learning-book-cover.png',
  'https://example.com/ml-fundamentals.pdf',
  'pdf',
  false
FROM public.categories c WHERE c.name = 'AI & ML'
ON CONFLICT DO NOTHING;

INSERT INTO public.books (title, author, description, category_id, pages, rating, cover_url, file_url, file_type, is_new) 
SELECT 
  'Modern Web Development',
  'Sarah Johnson',
  'Building responsive and performant web applications.',
  c.id,
  428,
  4.5,
  '/web-development-book-cover.png',
  'https://example.com/web-dev.pdf',
  'pdf',
  true
FROM public.categories c WHERE c.name = 'Web Development'
ON CONFLICT DO NOTHING;

INSERT INTO public.books (title, author, description, category_id, pages, rating, cover_url, file_url, file_type, is_new) 
SELECT 
  'Data Structures & Algorithms',
  'Thomas Cormen',
  'The definitive guide to algorithms and data structures.',
  c.id,
  1312,
  4.8,
  '/algorithms-book-cover.png',
  'https://example.com/algorithms.pdf',
  'pdf',
  false
FROM public.categories c WHERE c.name = 'Computer Science'
ON CONFLICT DO NOTHING;
