ALTER TABLE students
ADD COLUMN IF NOT EXISTS password VARCHAR(120);

ALTER TABLE students
ADD COLUMN IF NOT EXISTS role VARCHAR(20) DEFAULT 'USER';

INSERT INTO students(name, email, password, role, department, current_semester) VALUES
('Mahi Student', 'mahi@student.com', 'student123', 'USER', 'CSE', 3),
('Admin Officer', 'admin@klu.edu', 'admin123', 'ADMIN', 'Academic Affairs', 1)
ON CONFLICT (email) DO UPDATE SET
    password = EXCLUDED.password,
    role = EXCLUDED.role,
    department = EXCLUDED.department,
    current_semester = EXCLUDED.current_semester;

ALTER TABLE students
ALTER COLUMN password SET NOT NULL;

ALTER TABLE students
ALTER COLUMN role SET NOT NULL;

INSERT INTO courses(code, title, description, credits, level, category) VALUES
('CS101', 'Programming Fundamentals', 'Beginner programming using Java, logic building and problem solving.', 4, 'Beginner', 'Programming'),
('CS102', 'Data Structures', 'Arrays, linked lists, stacks, queues, trees and graphs.', 4, 'Intermediate', 'Programming'),
('CS201', 'Database Management Systems', 'SQL, normalization, transactions, indexing and PostgreSQL.', 3, 'Intermediate', 'Database'),
('CS301', 'Artificial Intelligence', 'Search, knowledge representation, machine learning basics and intelligent agents.', 4, 'Advanced', 'AI'),
('CS302', 'Machine Learning', 'Supervised learning, regression, classification and model evaluation.', 4, 'Advanced', 'AI'),
('CS210', 'Web Application Development', 'Frontend, backend, REST APIs and full-stack application development.', 3, 'Intermediate', 'Web')
ON CONFLICT (code) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    credits = EXCLUDED.credits,
    level = EXCLUDED.level,
    category = EXCLUDED.category;

INSERT INTO prerequisites(course_id, prerequisite_course_id)
SELECT c.id, p.id
FROM courses c, courses p
WHERE c.code = 'CS102'
  AND p.code = 'CS101'
  AND NOT EXISTS (
      SELECT 1 FROM prerequisites pr
      WHERE pr.course_id = c.id AND pr.prerequisite_course_id = p.id
  );

INSERT INTO prerequisites(course_id, prerequisite_course_id)
SELECT c.id, p.id
FROM courses c, courses p
WHERE c.code = 'CS301'
  AND p.code = 'CS102'
  AND NOT EXISTS (
      SELECT 1 FROM prerequisites pr
      WHERE pr.course_id = c.id AND pr.prerequisite_course_id = p.id
  );

INSERT INTO prerequisites(course_id, prerequisite_course_id)
SELECT c.id, p.id
FROM courses c, courses p
WHERE c.code = 'CS302'
  AND p.code = 'CS301'
  AND NOT EXISTS (
      SELECT 1 FROM prerequisites pr
      WHERE pr.course_id = c.id AND pr.prerequisite_course_id = p.id
  );
