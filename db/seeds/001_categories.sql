INSERT INTO categories (name, slug, color)
VALUES
  ('Work', 'work', '#2563EB'),
  ('Social', 'social', '#16A34A'),
  ('Personal', 'personal', '#EA580C'),
  ('Urgent', 'urgent', '#DC2626')
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  color = VALUES(color);
