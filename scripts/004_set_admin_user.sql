-- Set arush8512@gmail.com as admin user
UPDATE profiles 
SET is_admin = true 
WHERE id IN (
  SELECT id FROM auth.users WHERE email = 'arush8512@gmail.com'
);

-- If profile doesn't exist, create it
INSERT INTO profiles (id, is_admin)
SELECT id, true
FROM auth.users 
WHERE email = 'arush8512@gmail.com'
AND id NOT IN (SELECT id FROM profiles);
