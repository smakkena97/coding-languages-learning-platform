WITH track_rows AS (
  SELECT id, slug FROM tracks
), module_template AS (
  SELECT * FROM (VALUES
    (1, 'Foundations', 'foundations'),
    (2, 'Syntax and Core Concepts', 'syntax'),
    (3, 'Practice', 'practice'),
    (4, 'Mini-Project', 'mini_project'),
    (5, 'Final Quiz', 'final_quiz')
  ) AS m(position, title, type)
)
INSERT INTO modules (track_id, title, type, position)
SELECT t.id, m.title, m.type, m.position
FROM track_rows t
CROSS JOIN module_template m
ON CONFLICT (track_id, position) DO NOTHING;
