export type Department = {
  id: string;
  name: string;
  code: string;
  description: string;
  color: string;
  created_at: string;
};

export type Instructor = {
  id: string;
  full_name: string;
  email: string;
  department_id: string | null;
  title: string;
  phone: string;
  created_at: string;
  departments?: Department | null;
};

export type Course = {
  category?: string;
  level?: string;
  id: string;
  code: string;
  title: string;
  description: string;
  credits: number;
  department_id: string | null;
  instructor_id: string | null;
  max_capacity: number;
  status: 'active' | 'inactive' | 'upcoming';
  semester: string;
  year: number;
  created_at: string;
  departments?: Department | null;
  instructors?: Instructor | null;
  enrollment_count?: number;
};

export type Student = {
  id: string;
  full_name: string;
  email: string;
  student_id: string;
  department_id: string | null;
  enrollment_year: number;
  gpa: number;
  status: 'active' | 'graduated' | 'suspended';
  phone: string;
  created_at: string;
  departments?: Department | null;
};

export type Enrollment = {
  id: string;
  student_id: string;
  course_id: string;
  enrolled_at: string;
  grade: string | null;
  status: 'enrolled' | 'dropped' | 'completed';
  students?: Student | null;
  courses?: Course | null;
};

export type Schedule = {
  id: string;
  course_id: string;
  day_of_week: string;
  start_time: string;
  end_time: string;
  room: string;
  building: string;
  created_at: string;
  courses?: Course | null;
};

type TableMap = {
  departments: Department;
  instructors: Instructor;
  courses: Course;
  students: Student;
  enrollments: Enrollment;
  schedules: Schedule;
};

type TableName = keyof TableMap;
type RowOf<T extends TableName> = TableMap[T];
type DataStore = { [T in TableName]: RowOf<T>[] };
type SelectOptions = { count?: 'exact'; head?: boolean };
type MockResponse<T> = { data: T; count: number | null; error: null };
type MutationMode = 'select' | 'update' | 'delete';

const createdAt = '2025-01-10T00:00:00Z';

const mockDepartments: Department[] = [
  { id: 'dept-cse', name: 'Computer Science and Engineering', code: 'CSE', description: 'Programming, systems, cloud computing and full-stack engineering.', color: '#2563EB', created_at: createdAt },
  { id: 'dept-aiml', name: 'Artificial Intelligence and Machine Learning', code: 'AIML', description: 'Machine learning, data science, deep learning and intelligent applications.', color: '#7C3AED', created_at: createdAt },
  { id: 'dept-ds', name: 'Data Science', code: 'DS', description: 'Statistics, analytics, data engineering and business intelligence.', color: '#0F766E', created_at: createdAt },
  { id: 'dept-ece', name: 'Electronics and Communication Engineering', code: 'ECE', description: 'Signals, embedded systems, communication networks and VLSI.', color: '#F97316', created_at: createdAt },
  { id: 'dept-eee', name: 'Electrical and Electronics Engineering', code: 'EEE', description: 'Power systems, control engineering, electric drives and smart grids.', color: '#DC2626', created_at: createdAt },
  { id: 'dept-mech', name: 'Mechanical Engineering', code: 'MECH', description: 'Design, manufacturing, thermodynamics and robotics.', color: '#475569', created_at: createdAt },
  { id: 'dept-civil', name: 'Civil Engineering', code: 'CIVIL', description: 'Structures, transportation, geotechnical engineering and sustainable construction.', color: '#16A34A', created_at: createdAt },
];

const mockInstructors: Instructor[] = [
  { id: 'inst-1', full_name: 'Dr. Srinivas Reddy', email: 'srinivas.reddy@srkec.edu', department_id: 'dept-cse', title: 'Professor', phone: '9876501001', created_at: createdAt },
  { id: 'inst-2', full_name: 'Prof. Lakshmi Narayana', email: 'lakshmi.narayana@srkec.edu', department_id: 'dept-cse', title: 'Associate Professor', phone: '9876501002', created_at: createdAt },
  { id: 'inst-3', full_name: 'Dr. Padmaja Rao', email: 'padmaja.rao@srkec.edu', department_id: 'dept-aiml', title: 'Professor', phone: '9876501003', created_at: createdAt },
  { id: 'inst-4', full_name: 'Prof. Raghavendra Naidu', email: 'raghavendra.naidu@srkec.edu', department_id: 'dept-ds', title: 'Associate Professor', phone: '9876501004', created_at: createdAt },
  { id: 'inst-5', full_name: 'Dr. Suneetha Chowdary', email: 'suneetha.chowdary@srkec.edu', department_id: 'dept-ece', title: 'Professor', phone: '9876501005', created_at: createdAt },
  { id: 'inst-6', full_name: 'Prof. Murali Krishna', email: 'murali.krishna@srkec.edu', department_id: 'dept-eee', title: 'Associate Professor', phone: '9876501006', created_at: createdAt },
  { id: 'inst-7', full_name: 'Dr. Vijayalakshmi Reddy', email: 'vijayalakshmi.reddy@srkec.edu', department_id: 'dept-mech', title: 'Professor', phone: '9876501007', created_at: createdAt },
  { id: 'inst-8', full_name: 'Prof. Satish Kumar', email: 'satish.kumar@srkec.edu', department_id: 'dept-civil', title: 'Associate Professor', phone: '9876501008', created_at: createdAt },
  { id: 'inst-9', full_name: 'Dr. Meenakshi Iyer', email: 'meenakshi.iyer@srkec.edu', department_id: 'dept-aiml', title: 'Visiting Professor', phone: '9876501009', created_at: createdAt },
  { id: 'inst-10', full_name: 'Prof. Karthik Subramanian', email: 'karthik.subramanian@srkec.edu', department_id: 'dept-ece', title: 'Lecturer', phone: '9876501010', created_at: createdAt },
];

const mockCourses: Course[] = [
  { id: 'course-1', code: 'BTECH-CSE101', title: 'Programming for Problem Solving', description: 'C programming, debugging, algorithms and engineering problem solving.', credits: 4, department_id: 'dept-cse', instructor_id: 'inst-1', max_capacity: 72, status: 'active', semester: 'Fall', year: 2026, created_at: '2026-01-10T00:00:00Z' },
  { id: 'course-2', code: 'BTECH-CSE205', title: 'Data Structures and Algorithms', description: 'Stacks, queues, trees, graphs, hashing and algorithm analysis.', credits: 4, department_id: 'dept-cse', instructor_id: 'inst-2', max_capacity: 68, status: 'active', semester: 'Fall', year: 2026, created_at: '2026-01-12T00:00:00Z' },
  { id: 'course-3', code: 'BTECH-CSE310', title: 'Database Management Systems', description: 'Relational design, SQL, transactions, normalization and indexing.', credits: 4, department_id: 'dept-cse', instructor_id: 'inst-1', max_capacity: 66, status: 'active', semester: 'Fall', year: 2026, created_at: '2026-01-14T00:00:00Z' },
  { id: 'course-4', code: 'BTECH-AIML201', title: 'Artificial Intelligence', description: 'Search, reasoning, knowledge representation and intelligent agents.', credits: 3, department_id: 'dept-aiml', instructor_id: 'inst-3', max_capacity: 60, status: 'active', semester: 'Fall', year: 2026, created_at: '2026-01-16T00:00:00Z' },
  { id: 'course-5', code: 'BTECH-AIML302', title: 'Machine Learning', description: 'Regression, classification, clustering, model evaluation and deployment basics.', credits: 4, department_id: 'dept-aiml', instructor_id: 'inst-9', max_capacity: 58, status: 'active', semester: 'Fall', year: 2026, created_at: '2026-01-18T00:00:00Z' },
  { id: 'course-6', code: 'BTECH-DS210', title: 'Probability and Statistics for Data Science', description: 'Probability models, distributions, inference and exploratory analytics.', credits: 3, department_id: 'dept-ds', instructor_id: 'inst-4', max_capacity: 62, status: 'active', semester: 'Fall', year: 2026, created_at: '2026-01-20T00:00:00Z' },
  { id: 'course-7', code: 'BTECH-DS315', title: 'Big Data Analytics', description: 'Data pipelines, distributed processing, dashboards and decision analytics.', credits: 4, department_id: 'dept-ds', instructor_id: 'inst-4', max_capacity: 54, status: 'upcoming', semester: 'Spring', year: 2027, created_at: '2026-01-22T00:00:00Z' },
  { id: 'course-8', code: 'BTECH-ECE202', title: 'Digital Electronics', description: 'Logic circuits, flip-flops, counters, memories and digital design.', credits: 3, department_id: 'dept-ece', instructor_id: 'inst-5', max_capacity: 64, status: 'active', semester: 'Fall', year: 2026, created_at: '2026-01-24T00:00:00Z' },
  { id: 'course-9', code: 'BTECH-ECE305', title: 'Signals and Systems', description: 'Continuous and discrete signals, transforms, sampling and system response.', credits: 4, department_id: 'dept-ece', instructor_id: 'inst-10', max_capacity: 60, status: 'active', semester: 'Fall', year: 2026, created_at: '2026-01-26T00:00:00Z' },
  { id: 'course-10', code: 'BTECH-EEE204', title: 'Electrical Machines', description: 'Transformers, DC machines, induction machines and performance analysis.', credits: 4, department_id: 'dept-eee', instructor_id: 'inst-6', max_capacity: 58, status: 'active', semester: 'Fall', year: 2026, created_at: '2026-01-28T00:00:00Z' },
  { id: 'course-11', code: 'BTECH-MECH210', title: 'Thermodynamics', description: 'Laws of thermodynamics, cycles, entropy and engineering applications.', credits: 3, department_id: 'dept-mech', instructor_id: 'inst-7', max_capacity: 56, status: 'active', semester: 'Fall', year: 2026, created_at: '2026-01-30T00:00:00Z' },
  { id: 'course-12', code: 'BTECH-CIVIL220', title: 'Structural Analysis', description: 'Beams, trusses, frames, influence lines and structural modelling.', credits: 3, department_id: 'dept-civil', instructor_id: 'inst-8', max_capacity: 52, status: 'upcoming', semester: 'Spring', year: 2027, created_at: '2026-02-01T00:00:00Z' },
  { id: 'course-13', code: 'BTECH-CSE420', title: 'Cloud Computing and DevOps', description: 'Cloud services, containers, CI/CD, monitoring and deployment workflows for modern software teams.', credits: 4, department_id: 'dept-cse', instructor_id: 'inst-2', max_capacity: 72, status: 'active', semester: 'Fall', year: 2026, created_at: '2026-02-03T00:00:00Z' },
  { id: 'course-14', code: 'BTECH-DS360', title: 'Mathematical Data Science', description: 'Linear algebra, optimization, probability, statistical learning and mathematical foundations for data science.', credits: 4, department_id: 'dept-ds', instructor_id: 'inst-4', max_capacity: 70, status: 'active', semester: 'Fall', year: 2026, created_at: '2026-02-05T00:00:00Z' },
];

const mockStudents: Student[] = [
  { id: 'student-1', full_name: 'Sai Kiran Reddy', email: 'sai.kiran@srkec.edu', student_id: 'STU2024001', department_id: 'dept-cse', enrollment_year: 2024, gpa: 3.92, status: 'active', phone: '9000010001', created_at: '2024-01-10T00:00:00Z' },
  { id: 'student-2', full_name: 'Anusha Chowdary', email: 'anusha.chowdary@srkec.edu', student_id: 'STU2024002', department_id: 'dept-cse', enrollment_year: 2024, gpa: 3.84, status: 'active', phone: '9000010002', created_at: '2024-01-10T00:00:00Z' },
  { id: 'student-3', full_name: 'Venkatesh Naidu', email: 'venkatesh.naidu@srkec.edu', student_id: 'STU2023001', department_id: 'dept-aiml', enrollment_year: 2023, gpa: 3.73, status: 'active', phone: '9000010003', created_at: '2023-01-10T00:00:00Z' },
  { id: 'student-4', full_name: 'Harika Goud', email: 'harika.goud@srkec.edu', student_id: 'STU2023002', department_id: 'dept-ds', enrollment_year: 2023, gpa: 3.68, status: 'active', phone: '9000010004', created_at: '2023-01-10T00:00:00Z' },
  { id: 'student-5', full_name: 'Praneeth Varma', email: 'praneeth.varma@srkec.edu', student_id: 'STU2024003', department_id: 'dept-ece', enrollment_year: 2024, gpa: 3.61, status: 'active', phone: '9000010005', created_at: '2024-01-10T00:00:00Z' },
  { id: 'student-6', full_name: 'Sravani Yadav', email: 'sravani.yadav@srkec.edu', student_id: 'STU2022001', department_id: 'dept-eee', enrollment_year: 2022, gpa: 3.58, status: 'active', phone: '9000010006', created_at: '2022-01-10T00:00:00Z' },
  { id: 'student-7', full_name: 'Charan Teja', email: 'charan.teja@srkec.edu', student_id: 'STU2024004', department_id: 'dept-mech', enrollment_year: 2024, gpa: 3.43, status: 'active', phone: '9000010007', created_at: '2024-01-10T00:00:00Z' },
  { id: 'student-8', full_name: 'Bhavana Reddy', email: 'bhavana.reddy@srkec.edu', student_id: 'STU2023003', department_id: 'dept-civil', enrollment_year: 2023, gpa: 3.37, status: 'active', phone: '9000010008', created_at: '2023-01-10T00:00:00Z' },
  { id: 'student-9', full_name: 'Naveen Kumar', email: 'naveen.kumar@srkec.edu', student_id: 'STU2022002', department_id: 'dept-cse', enrollment_year: 2022, gpa: 3.32, status: 'active', phone: '9000010009', created_at: '2022-01-10T00:00:00Z' },
  { id: 'student-10', full_name: 'Deepika Naidu', email: 'deepika.naidu@srkec.edu', student_id: 'STU2024005', department_id: 'dept-aiml', enrollment_year: 2024, gpa: 3.29, status: 'active', phone: '9000010010', created_at: '2024-01-10T00:00:00Z' },
  { id: 'student-11', full_name: 'Manoj Chowdary', email: 'manoj.chowdary@srkec.edu', student_id: 'STU2021001', department_id: 'dept-ds', enrollment_year: 2021, gpa: 3.22, status: 'graduated', phone: '9000010011', created_at: '2021-01-10T00:00:00Z' },
  { id: 'student-12', full_name: 'Keerthi Priya', email: 'keerthi.priya@srkec.edu', student_id: 'STU2024006', department_id: 'dept-ece', enrollment_year: 2024, gpa: 3.19, status: 'active', phone: '9000010012', created_at: '2024-01-10T00:00:00Z' },
  { id: 'student-13', full_name: 'Ravi Teja', email: 'ravi.teja@srkec.edu', student_id: 'STU2023004', department_id: 'dept-eee', enrollment_year: 2023, gpa: 3.08, status: 'active', phone: '9000010013', created_at: '2023-01-10T00:00:00Z' },
  { id: 'student-14', full_name: 'Mounika Goud', email: 'mounika.goud@srkec.edu', student_id: 'STU2023005', department_id: 'dept-mech', enrollment_year: 2023, gpa: 3.01, status: 'active', phone: '9000010014', created_at: '2023-01-10T00:00:00Z' },
  { id: 'student-15', full_name: 'Pavan Kalyan', email: 'pavan.kalyan@srkec.edu', student_id: 'STU2024007', department_id: 'dept-civil', enrollment_year: 2024, gpa: 2.96, status: 'active', phone: '9000010015', created_at: '2024-01-10T00:00:00Z' },
  { id: 'student-16', full_name: 'Lahari Reddy', email: 'lahari.reddy@srkec.edu', student_id: 'STU2022003', department_id: 'dept-cse', enrollment_year: 2022, gpa: 2.88, status: 'active', phone: '9000010016', created_at: '2022-01-10T00:00:00Z' },
  { id: 'student-17', full_name: 'Sandeep Varma', email: 'sandeep.varma@srkec.edu', student_id: 'STU2024008', department_id: 'dept-aiml', enrollment_year: 2024, gpa: 2.81, status: 'active', phone: '9000010017', created_at: '2024-01-10T00:00:00Z' },
  { id: 'student-18', full_name: 'Yamini Naidu', email: 'yamini.naidu@srkec.edu', student_id: 'STU2023006', department_id: 'dept-ds', enrollment_year: 2023, gpa: 2.74, status: 'active', phone: '9000010018', created_at: '2023-01-10T00:00:00Z' },
  { id: 'student-19', full_name: 'Ganesh Babu', email: 'ganesh.babu@srkec.edu', student_id: 'STU2022004', department_id: 'dept-ece', enrollment_year: 2022, gpa: 2.66, status: 'active', phone: '9000010019', created_at: '2022-01-10T00:00:00Z' },
  { id: 'student-20', full_name: 'Sindhuja Chowdary', email: 'sindhuja.chowdary@srkec.edu', student_id: 'STU2024009', department_id: 'dept-eee', enrollment_year: 2024, gpa: 2.59, status: 'active', phone: '9000010020', created_at: '2024-01-10T00:00:00Z' },
  { id: 'student-21', full_name: 'Arjun Nair', email: 'arjun.nair@srkec.edu', student_id: 'STU2024010', department_id: 'dept-mech', enrollment_year: 2024, gpa: 3.46, status: 'active', phone: '9000010021', created_at: '2024-01-10T00:00:00Z' },
  { id: 'student-22', full_name: 'Divya Menon', email: 'divya.menon@srkec.edu', student_id: 'STU2023010', department_id: 'dept-civil', enrollment_year: 2023, gpa: 3.14, status: 'active', phone: '9000010022', created_at: '2023-01-10T00:00:00Z' },
  { id: 'student-23', full_name: 'Nikhil Gowda', email: 'nikhil.gowda@srkec.edu', student_id: 'STU2022010', department_id: 'dept-cse', enrollment_year: 2022, gpa: 2.48, status: 'suspended', phone: '9000010023', created_at: '2022-01-10T00:00:00Z' },
  { id: 'student-24', full_name: 'Aishwarya Iyer', email: 'aishwarya.iyer@srkec.edu', student_id: 'STU2024011', department_id: 'dept-aiml', enrollment_year: 2024, gpa: 3.76, status: 'active', phone: '9000010024', created_at: '2024-01-10T00:00:00Z' },
  { id: 'student-25', full_name: 'Abhinav Reddy', email: 'abhinav.reddy.25@klu.example.edu', student_id: 'KLU2025CSE001', department_id: 'dept-cse', enrollment_year: 2025, gpa: 3.81, status: 'active', phone: '9000010025', created_at: '2025-07-01T00:00:00Z' },
  { id: 'student-26', full_name: 'Meghana Chowdary', email: 'meghana.chowdary.25@klu.example.edu', student_id: 'KLU2025CSE002', department_id: 'dept-cse', enrollment_year: 2025, gpa: 3.77, status: 'active', phone: '9000010026', created_at: '2025-07-01T00:00:00Z' },
  { id: 'student-27', full_name: 'Karthikeya Naidu', email: 'karthikeya.naidu.25@klu.example.edu', student_id: 'KLU2025CSE003', department_id: 'dept-cse', enrollment_year: 2025, gpa: 3.62, status: 'active', phone: '9000010027', created_at: '2025-07-01T00:00:00Z' },
  { id: 'student-28', full_name: 'Sahithi Reddy', email: 'sahithi.reddy.25@klu.example.edu', student_id: 'KLU2025CSE004', department_id: 'dept-cse', enrollment_year: 2025, gpa: 3.54, status: 'active', phone: '9000010028', created_at: '2025-07-01T00:00:00Z' },
  { id: 'student-29', full_name: 'Vishnu Vardhan', email: 'vishnu.vardhan.25@klu.example.edu', student_id: 'KLU2025CSE005', department_id: 'dept-cse', enrollment_year: 2025, gpa: 3.35, status: 'active', phone: '9000010029', created_at: '2025-07-01T00:00:00Z' },
  { id: 'student-30', full_name: 'Poojitha Goud', email: 'poojitha.goud.25@klu.example.edu', student_id: 'KLU2025CSE006', department_id: 'dept-cse', enrollment_year: 2025, gpa: 3.18, status: 'active', phone: '9000010030', created_at: '2025-07-01T00:00:00Z' },
  { id: 'student-31', full_name: 'Rohith Varma', email: 'rohith.varma.25@klu.example.edu', student_id: 'KLU2025AIML001', department_id: 'dept-aiml', enrollment_year: 2025, gpa: 3.89, status: 'active', phone: '9000010031', created_at: '2025-07-01T00:00:00Z' },
  { id: 'student-32', full_name: 'Nandini Priya', email: 'nandini.priya.25@klu.example.edu', student_id: 'KLU2025AIML002', department_id: 'dept-aiml', enrollment_year: 2025, gpa: 3.71, status: 'active', phone: '9000010032', created_at: '2025-07-01T00:00:00Z' },
  { id: 'student-33', full_name: 'Dheeraj Kumar', email: 'dheeraj.kumar.25@klu.example.edu', student_id: 'KLU2025AIML003', department_id: 'dept-aiml', enrollment_year: 2025, gpa: 3.48, status: 'active', phone: '9000010033', created_at: '2025-07-01T00:00:00Z' },
  { id: 'student-34', full_name: 'Lasya Sree', email: 'lasya.sree.25@klu.example.edu', student_id: 'KLU2025AIML004', department_id: 'dept-aiml', enrollment_year: 2025, gpa: 3.31, status: 'active', phone: '9000010034', created_at: '2025-07-01T00:00:00Z' },
  { id: 'student-35', full_name: 'Tarun Sai', email: 'tarun.sai.25@klu.example.edu', student_id: 'KLU2025AIML005', department_id: 'dept-aiml', enrollment_year: 2025, gpa: 3.16, status: 'active', phone: '9000010035', created_at: '2025-07-01T00:00:00Z' },
  { id: 'student-36', full_name: 'Sindhu Rani', email: 'sindhu.rani.25@klu.example.edu', student_id: 'KLU2025AIML006', department_id: 'dept-aiml', enrollment_year: 2025, gpa: 2.98, status: 'active', phone: '9000010036', created_at: '2025-07-01T00:00:00Z' },
  { id: 'student-37', full_name: 'Ajay Krishna', email: 'ajay.krishna.25@klu.example.edu', student_id: 'KLU2025DS001', department_id: 'dept-ds', enrollment_year: 2025, gpa: 3.64, status: 'active', phone: '9000010037', created_at: '2025-07-01T00:00:00Z' },
  { id: 'student-38', full_name: 'Gayathri Menon', email: 'gayathri.menon.25@klu.example.edu', student_id: 'KLU2025DS002', department_id: 'dept-ds', enrollment_year: 2025, gpa: 3.57, status: 'active', phone: '9000010038', created_at: '2025-07-01T00:00:00Z' },
  { id: 'student-39', full_name: 'Naveen Chandra', email: 'naveen.chandra.25@klu.example.edu', student_id: 'KLU2025DS003', department_id: 'dept-ds', enrollment_year: 2025, gpa: 3.24, status: 'active', phone: '9000010039', created_at: '2025-07-01T00:00:00Z' },
  { id: 'student-40', full_name: 'Sushmitha Rao', email: 'sushmitha.rao.25@klu.example.edu', student_id: 'KLU2025DS004', department_id: 'dept-ds', enrollment_year: 2025, gpa: 3.11, status: 'active', phone: '9000010040', created_at: '2025-07-01T00:00:00Z' },
  { id: 'student-41', full_name: 'Bharath Teja', email: 'bharath.teja.25@klu.example.edu', student_id: 'KLU2025DS005', department_id: 'dept-ds', enrollment_year: 2025, gpa: 2.93, status: 'active', phone: '9000010041', created_at: '2025-07-01T00:00:00Z' },
  { id: 'student-42', full_name: 'Madhuri Iyer', email: 'madhuri.iyer.25@klu.example.edu', student_id: 'KLU2025DS006', department_id: 'dept-ds', enrollment_year: 2025, gpa: 2.86, status: 'active', phone: '9000010042', created_at: '2025-07-01T00:00:00Z' },
  { id: 'student-43', full_name: 'Sanjay Reddy', email: 'sanjay.reddy.25@klu.example.edu', student_id: 'KLU2025ECE001', department_id: 'dept-ece', enrollment_year: 2025, gpa: 3.58, status: 'active', phone: '9000010043', created_at: '2025-07-01T00:00:00Z' },
  { id: 'student-44', full_name: 'Janani Subramanian', email: 'janani.subramanian.25@klu.example.edu', student_id: 'KLU2025ECE002', department_id: 'dept-ece', enrollment_year: 2025, gpa: 3.49, status: 'active', phone: '9000010044', created_at: '2025-07-01T00:00:00Z' },
  { id: 'student-45', full_name: 'Prudhvi Raj', email: 'prudhvi.raj.25@klu.example.edu', student_id: 'KLU2025ECE003', department_id: 'dept-ece', enrollment_year: 2025, gpa: 3.26, status: 'active', phone: '9000010045', created_at: '2025-07-01T00:00:00Z' },
  { id: 'student-46', full_name: 'Kavya Sree', email: 'kavya.sree.25@klu.example.edu', student_id: 'KLU2025ECE004', department_id: 'dept-ece', enrollment_year: 2025, gpa: 3.04, status: 'active', phone: '9000010046', created_at: '2025-07-01T00:00:00Z' },
  { id: 'student-47', full_name: 'Harsha Vardhan', email: 'harsha.vardhan.25@klu.example.edu', student_id: 'KLU2025ECE005', department_id: 'dept-ece', enrollment_year: 2025, gpa: 2.91, status: 'active', phone: '9000010047', created_at: '2025-07-01T00:00:00Z' },
  { id: 'student-48', full_name: 'Ramya Lakshmi', email: 'ramya.lakshmi.25@klu.example.edu', student_id: 'KLU2025ECE006', department_id: 'dept-ece', enrollment_year: 2025, gpa: 2.82, status: 'active', phone: '9000010048', created_at: '2025-07-01T00:00:00Z' },
  { id: 'student-49', full_name: 'Sriram Murthy', email: 'sriram.murthy.25@klu.example.edu', student_id: 'KLU2025EEE001', department_id: 'dept-eee', enrollment_year: 2025, gpa: 3.45, status: 'active', phone: '9000010049', created_at: '2025-07-01T00:00:00Z' },
  { id: 'student-50', full_name: 'Vaishnavi Devi', email: 'vaishnavi.devi.25@klu.example.edu', student_id: 'KLU2025EEE002', department_id: 'dept-eee', enrollment_year: 2025, gpa: 3.38, status: 'active', phone: '9000010050', created_at: '2025-07-01T00:00:00Z' },
  { id: 'student-51', full_name: 'Lokesh Babu', email: 'lokesh.babu.25@klu.example.edu', student_id: 'KLU2025EEE003', department_id: 'dept-eee', enrollment_year: 2025, gpa: 3.07, status: 'active', phone: '9000010051', created_at: '2025-07-01T00:00:00Z' },
  { id: 'student-52', full_name: 'Hema Latha', email: 'hema.latha.25@klu.example.edu', student_id: 'KLU2025EEE004', department_id: 'dept-eee', enrollment_year: 2025, gpa: 2.95, status: 'active', phone: '9000010052', created_at: '2025-07-01T00:00:00Z' },
  { id: 'student-53', full_name: 'Manikanta Sai', email: 'manikanta.sai.25@klu.example.edu', student_id: 'KLU2025MECH001', department_id: 'dept-mech', enrollment_year: 2025, gpa: 3.29, status: 'active', phone: '9000010053', created_at: '2025-07-01T00:00:00Z' },
  { id: 'student-54', full_name: 'Rithika Nair', email: 'rithika.nair.25@klu.example.edu', student_id: 'KLU2025MECH002', department_id: 'dept-mech', enrollment_year: 2025, gpa: 3.17, status: 'active', phone: '9000010054', created_at: '2025-07-01T00:00:00Z' },
  { id: 'student-55', full_name: 'Vamsi Krishna', email: 'vamsi.krishna.25@klu.example.edu', student_id: 'KLU2025MECH003', department_id: 'dept-mech', enrollment_year: 2025, gpa: 2.89, status: 'active', phone: '9000010055', created_at: '2025-07-01T00:00:00Z' },
  { id: 'student-56', full_name: 'Sneha Madhav', email: 'sneha.madhav.25@klu.example.edu', student_id: 'KLU2025MECH004', department_id: 'dept-mech', enrollment_year: 2025, gpa: 2.76, status: 'active', phone: '9000010056', created_at: '2025-07-01T00:00:00Z' },
  { id: 'student-57', full_name: 'Gopi Chand', email: 'gopi.chand.25@klu.example.edu', student_id: 'KLU2025CIVIL001', department_id: 'dept-civil', enrollment_year: 2025, gpa: 3.22, status: 'active', phone: '9000010057', created_at: '2025-07-01T00:00:00Z' },
  { id: 'student-58', full_name: 'Ananya Ramesh', email: 'ananya.ramesh.25@klu.example.edu', student_id: 'KLU2025CIVIL002', department_id: 'dept-civil', enrollment_year: 2025, gpa: 3.12, status: 'active', phone: '9000010058', created_at: '2025-07-01T00:00:00Z' },
  { id: 'student-59', full_name: 'Kiran Kumar', email: 'kiran.kumar.25@klu.example.edu', student_id: 'KLU2025CIVIL003', department_id: 'dept-civil', enrollment_year: 2025, gpa: 2.84, status: 'active', phone: '9000010059', created_at: '2025-07-01T00:00:00Z' },
  { id: 'student-60', full_name: 'Deepthi Varma', email: 'deepthi.varma.25@klu.example.edu', student_id: 'KLU2025CIVIL004', department_id: 'dept-civil', enrollment_year: 2025, gpa: 2.71, status: 'active', phone: '9000010060', created_at: '2025-07-01T00:00:00Z' },
];

const branchIntakePlan = [
  { departmentId: 'dept-cse', code: 'CSE', existingCount: 6, newCount: 24, courses: ['course-1', 'course-2', 'course-3', 'course-13'] },
  { departmentId: 'dept-aiml', code: 'AIML', existingCount: 6, newCount: 18, courses: ['course-4', 'course-5'] },
  { departmentId: 'dept-ds', code: 'DS', existingCount: 6, newCount: 20, courses: ['course-6', 'course-7', 'course-14'] },
  { departmentId: 'dept-ece', code: 'ECE', existingCount: 6, newCount: 14, courses: ['course-8', 'course-9'] },
  { departmentId: 'dept-eee', code: 'EEE', existingCount: 4, newCount: 8, courses: ['course-10'] },
  { departmentId: 'dept-mech', code: 'MECH', existingCount: 4, newCount: 6, courses: ['course-11'] },
  { departmentId: 'dept-civil', code: 'CIVIL', existingCount: 4, newCount: 6, courses: ['course-12'] },
] as const;

const studentFirstNames = [
  'Aditya', 'Bhargav', 'Chaitanya', 'Deepak', 'Eesha', 'Faizal', 'Girish', 'Hemanth', 'Ishwarya', 'Jayanth',
  'Kavitha', 'Lokesh', 'Mahesh', 'Niranjan', 'Ojasvi', 'Pranav', 'Raghav', 'Sowmya', 'Tejaswini', 'Uday',
  'Vasavi', 'Yashwanth', 'Anirudh', 'Bhuvana', 'Charitha', 'Dinesh', 'Eshwar', 'Harini', 'Jeevan', 'Kalyani',
  'Lavanya', 'Madhav', 'Nithin', 'Pallavi', 'Rakesh', 'Samyuktha', 'Tanmay', 'Varshini', 'Yogesh', 'Akshara',
  'Bala Sai', 'Chandana', 'Deekshith', 'Greeshma', 'Hitesh', 'Indu', 'Jagadeesh', 'Kiranmai', 'Madhuri', 'Naveenya',
];

const studentLastNames = [
  'Reddy', 'Naidu', 'Chowdary', 'Goud', 'Varma', 'Yadav', 'Rao', 'Iyer', 'Menon', 'Nair',
  'Kumar', 'Prasad', 'Murthy', 'Sastry', 'Krishna', 'Sree', 'Babu', 'Rani', 'Devi', 'Vardhan',
  'Chandra', 'Subramanian', 'Madhav', 'Gowda', 'Pillai', 'Shetty', 'Acharya', 'Ramesh', 'Lakshmi', 'Teja',
];

const toEmailName = (name: string) => name.toLowerCase().replace(/\s+/g, '.');

const makeGpa = (index: number) => Number((2.65 + ((index * 17) % 130) / 100).toFixed(2));

const generatedKl2025Students: Student[] = branchIntakePlan.flatMap((branch, branchIndex) => (
  Array.from({ length: branch.newCount }, (_, index) => {
    const numericId = 61 + branchIntakePlan.slice(0, branchIndex).reduce((total, item) => total + item.newCount, 0) + index;
    const rollNumber = branch.existingCount + index + 1;
    const firstName = studentFirstNames[(numericId + branchIndex * 3) % studentFirstNames.length];
    const lastName = studentLastNames[(numericId * 2 + branchIndex) % studentLastNames.length];
    const fullName = `${firstName} ${lastName}`;

    return {
      id: `student-${numericId}`,
      full_name: fullName,
      email: `${toEmailName(fullName)}.${branch.code.toLowerCase()}25@klu.example.edu`,
      student_id: `KLU2025${branch.code}${String(rollNumber).padStart(3, '0')}`,
      department_id: branch.departmentId,
      enrollment_year: 2025,
      gpa: makeGpa(numericId),
      status: 'active',
      phone: `900001${String(numericId).padStart(4, '0')}`,
      created_at: '2025-07-01T00:00:00Z',
    };
  })
));

const allMockStudents = [...mockStudents, ...generatedKl2025Students];

const mockEnrollments: Enrollment[] = [
  { id: 'enr-1', student_id: 'student-1', course_id: 'course-1', enrolled_at: '2026-01-20T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-2', student_id: 'student-1', course_id: 'course-2', enrolled_at: '2026-01-21T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-3', student_id: 'student-1', course_id: 'course-3', enrolled_at: '2026-01-22T00:00:00Z', grade: 'A', status: 'completed' },
  { id: 'enr-4', student_id: 'student-2', course_id: 'course-1', enrolled_at: '2026-01-20T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-5', student_id: 'student-2', course_id: 'course-2', enrolled_at: '2026-01-21T00:00:00Z', grade: 'A-', status: 'completed' },
  { id: 'enr-6', student_id: 'student-3', course_id: 'course-4', enrolled_at: '2026-01-22T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-7', student_id: 'student-3', course_id: 'course-5', enrolled_at: '2026-01-23T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-8', student_id: 'student-4', course_id: 'course-6', enrolled_at: '2026-01-24T00:00:00Z', grade: 'B+', status: 'completed' },
  { id: 'enr-9', student_id: 'student-4', course_id: 'course-7', enrolled_at: '2026-01-25T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-10', student_id: 'student-5', course_id: 'course-8', enrolled_at: '2026-01-26T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-11', student_id: 'student-5', course_id: 'course-9', enrolled_at: '2026-01-27T00:00:00Z', grade: 'B', status: 'completed' },
  { id: 'enr-12', student_id: 'student-6', course_id: 'course-10', enrolled_at: '2026-01-28T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-13', student_id: 'student-7', course_id: 'course-11', enrolled_at: '2026-01-29T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-14', student_id: 'student-8', course_id: 'course-12', enrolled_at: '2026-01-30T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-15', student_id: 'student-9', course_id: 'course-2', enrolled_at: '2026-01-31T00:00:00Z', grade: 'A', status: 'completed' },
  { id: 'enr-16', student_id: 'student-10', course_id: 'course-5', enrolled_at: '2026-02-01T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-17', student_id: 'student-11', course_id: 'course-6', enrolled_at: '2026-02-02T00:00:00Z', grade: 'A-', status: 'completed' },
  { id: 'enr-18', student_id: 'student-12', course_id: 'course-8', enrolled_at: '2026-02-03T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-19', student_id: 'student-13', course_id: 'course-10', enrolled_at: '2026-02-04T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-20', student_id: 'student-14', course_id: 'course-11', enrolled_at: '2026-02-05T00:00:00Z', grade: 'B', status: 'completed' },
  { id: 'enr-21', student_id: 'student-15', course_id: 'course-12', enrolled_at: '2026-02-06T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-22', student_id: 'student-16', course_id: 'course-3', enrolled_at: '2026-02-07T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-23', student_id: 'student-17', course_id: 'course-4', enrolled_at: '2026-02-08T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-24', student_id: 'student-18', course_id: 'course-7', enrolled_at: '2026-02-09T00:00:00Z', grade: null, status: 'dropped' },
  { id: 'enr-25', student_id: 'student-19', course_id: 'course-9', enrolled_at: '2026-02-10T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-26', student_id: 'student-20', course_id: 'course-10', enrolled_at: '2026-02-11T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-27', student_id: 'student-21', course_id: 'course-11', enrolled_at: '2026-02-12T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-28', student_id: 'student-22', course_id: 'course-12', enrolled_at: '2026-02-13T00:00:00Z', grade: 'B+', status: 'completed' },
  { id: 'enr-29', student_id: 'student-23', course_id: 'course-1', enrolled_at: '2026-02-14T00:00:00Z', grade: null, status: 'dropped' },
  { id: 'enr-30', student_id: 'student-24', course_id: 'course-5', enrolled_at: '2026-02-15T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-31', student_id: 'student-25', course_id: 'course-1', enrolled_at: '2026-02-16T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-32', student_id: 'student-25', course_id: 'course-13', enrolled_at: '2026-02-16T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-33', student_id: 'student-26', course_id: 'course-2', enrolled_at: '2026-02-16T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-34', student_id: 'student-26', course_id: 'course-13', enrolled_at: '2026-02-16T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-35', student_id: 'student-27', course_id: 'course-3', enrolled_at: '2026-02-17T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-36', student_id: 'student-27', course_id: 'course-13', enrolled_at: '2026-02-17T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-37', student_id: 'student-28', course_id: 'course-1', enrolled_at: '2026-02-17T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-38', student_id: 'student-29', course_id: 'course-2', enrolled_at: '2026-02-18T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-39', student_id: 'student-30', course_id: 'course-13', enrolled_at: '2026-02-18T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-40', student_id: 'student-31', course_id: 'course-4', enrolled_at: '2026-02-19T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-41', student_id: 'student-31', course_id: 'course-5', enrolled_at: '2026-02-19T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-42', student_id: 'student-32', course_id: 'course-5', enrolled_at: '2026-02-19T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-43', student_id: 'student-33', course_id: 'course-4', enrolled_at: '2026-02-20T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-44', student_id: 'student-34', course_id: 'course-5', enrolled_at: '2026-02-20T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-45', student_id: 'student-35', course_id: 'course-4', enrolled_at: '2026-02-21T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-46', student_id: 'student-36', course_id: 'course-5', enrolled_at: '2026-02-21T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-47', student_id: 'student-37', course_id: 'course-6', enrolled_at: '2026-02-22T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-48', student_id: 'student-38', course_id: 'course-6', enrolled_at: '2026-02-22T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-49', student_id: 'student-39', course_id: 'course-7', enrolled_at: '2026-02-23T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-50', student_id: 'student-40', course_id: 'course-6', enrolled_at: '2026-02-23T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-51', student_id: 'student-41', course_id: 'course-7', enrolled_at: '2026-02-24T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-52', student_id: 'student-42', course_id: 'course-6', enrolled_at: '2026-02-24T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-53', student_id: 'student-43', course_id: 'course-8', enrolled_at: '2026-02-25T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-54', student_id: 'student-44', course_id: 'course-9', enrolled_at: '2026-02-25T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-55', student_id: 'student-45', course_id: 'course-8', enrolled_at: '2026-02-26T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-56', student_id: 'student-46', course_id: 'course-9', enrolled_at: '2026-02-26T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-57', student_id: 'student-47', course_id: 'course-8', enrolled_at: '2026-02-27T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-58', student_id: 'student-48', course_id: 'course-9', enrolled_at: '2026-02-27T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-59', student_id: 'student-49', course_id: 'course-10', enrolled_at: '2026-02-28T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-60', student_id: 'student-50', course_id: 'course-10', enrolled_at: '2026-02-28T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-61', student_id: 'student-51', course_id: 'course-10', enrolled_at: '2026-03-01T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-62', student_id: 'student-52', course_id: 'course-10', enrolled_at: '2026-03-01T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-63', student_id: 'student-53', course_id: 'course-11', enrolled_at: '2026-03-02T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-64', student_id: 'student-54', course_id: 'course-11', enrolled_at: '2026-03-02T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-65', student_id: 'student-55', course_id: 'course-11', enrolled_at: '2026-03-03T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-66', student_id: 'student-56', course_id: 'course-11', enrolled_at: '2026-03-03T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-67', student_id: 'student-57', course_id: 'course-12', enrolled_at: '2026-03-04T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-68', student_id: 'student-58', course_id: 'course-12', enrolled_at: '2026-03-04T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-69', student_id: 'student-59', course_id: 'course-12', enrolled_at: '2026-03-05T00:00:00Z', grade: null, status: 'enrolled' },
  { id: 'enr-70', student_id: 'student-60', course_id: 'course-12', enrolled_at: '2026-03-05T00:00:00Z', grade: null, status: 'enrolled' },
];

const generatedKl2025Enrollments: Enrollment[] = generatedKl2025Students.flatMap((student, studentIndex) => {
  const branch = branchIntakePlan.find(item => item.departmentId === student.department_id);
  if (!branch) return [];

  const assignedCourses = Array.from({ length: Math.min(2, branch.courses.length) }, (_, courseIndex) => (
    branch.courses[(studentIndex + courseIndex) % branch.courses.length]
  ));

  return assignedCourses.map((courseId, courseIndex) => ({
    id: `enr-${71 + studentIndex * 2 + courseIndex}`,
    student_id: student.id,
    course_id: courseId,
    enrolled_at: `2026-03-${String((studentIndex % 24) + 6).padStart(2, '0')}T00:00:00Z`,
    grade: null,
    status: 'enrolled' as const,
  }));
});

const allMockEnrollments = [...mockEnrollments, ...generatedKl2025Enrollments];

const mockSchedules: Schedule[] = [
  { id: 'sched-1', course_id: 'course-1', day_of_week: 'Monday', start_time: '09:00', end_time: '10:30', room: 'CSE-101', building: 'Aryabhatta Academic Block', created_at: createdAt },
  { id: 'sched-2', course_id: 'course-2', day_of_week: 'Monday', start_time: '11:00', end_time: '12:30', room: 'CSE-204', building: 'Aryabhatta Academic Block', created_at: createdAt },
  { id: 'sched-3', course_id: 'course-8', day_of_week: 'Monday', start_time: '14:00', end_time: '15:30', room: 'ECE-210', building: 'Visvesvaraya Labs', created_at: createdAt },
  { id: 'sched-4', course_id: 'course-3', day_of_week: 'Tuesday', start_time: '09:00', end_time: '10:30', room: 'DB-302', building: 'Ramanujan Computing Centre', created_at: createdAt },
  { id: 'sched-5', course_id: 'course-5', day_of_week: 'Tuesday', start_time: '11:00', end_time: '12:30', room: 'AI-105', building: 'APJ Abdul Kalam AI Lab', created_at: createdAt },
  { id: 'sched-6', course_id: 'course-10', day_of_week: 'Tuesday', start_time: '14:00', end_time: '15:30', room: 'EEE-118', building: 'Power Systems Lab', created_at: createdAt },
  { id: 'sched-7', course_id: 'course-4', day_of_week: 'Wednesday', start_time: '09:00', end_time: '10:30', room: 'AI-201', building: 'APJ Abdul Kalam AI Lab', created_at: createdAt },
  { id: 'sched-8', course_id: 'course-6', day_of_week: 'Wednesday', start_time: '11:00', end_time: '12:30', room: 'DS-102', building: 'Ramanujan Analytics Studio', created_at: createdAt },
  { id: 'sched-9', course_id: 'course-11', day_of_week: 'Wednesday', start_time: '15:00', end_time: '16:30', room: 'ME-207', building: 'CV Raman Workshop Block', created_at: createdAt },
  { id: 'sched-10', course_id: 'course-9', day_of_week: 'Thursday', start_time: '09:00', end_time: '10:30', room: 'ECE-305', building: 'Visvesvaraya Labs', created_at: createdAt },
  { id: 'sched-11', course_id: 'course-7', day_of_week: 'Thursday', start_time: '11:00', end_time: '12:30', room: 'DS-304', building: 'Ramanujan Analytics Studio', created_at: createdAt },
  { id: 'sched-12', course_id: 'course-12', day_of_week: 'Thursday', start_time: '14:00', end_time: '15:30', room: 'CE-112', building: 'Mokshagundam Civil Block', created_at: createdAt },
  { id: 'sched-13', course_id: 'course-2', day_of_week: 'Friday', start_time: '09:00', end_time: '10:30', room: 'CSE-204', building: 'Aryabhatta Academic Block', created_at: createdAt },
  { id: 'sched-14', course_id: 'course-3', day_of_week: 'Friday', start_time: '11:00', end_time: '12:30', room: 'DB-302', building: 'Ramanujan Computing Centre', created_at: createdAt },
  { id: 'sched-15', course_id: 'course-5', day_of_week: 'Friday', start_time: '14:00', end_time: '16:00', room: 'AI-105', building: 'APJ Abdul Kalam AI Lab', created_at: createdAt },
  { id: 'sched-16', course_id: 'course-1', day_of_week: 'Saturday', start_time: '10:00', end_time: '12:00', room: 'CSE-LAB1', building: 'Innovation Lab', created_at: createdAt },
  { id: 'sched-17', course_id: 'course-13', day_of_week: 'Tuesday', start_time: '16:00', end_time: '17:30', room: 'CLOUD-401', building: 'KL Innovation Tower', created_at: createdAt },
  { id: 'sched-18', course_id: 'course-13', day_of_week: 'Saturday', start_time: '13:00', end_time: '15:00', room: 'DEVOPS-LAB', building: 'KL Innovation Tower', created_at: createdAt },
  { id: 'sched-19', course_id: 'course-14', day_of_week: 'Monday', start_time: '16:00', end_time: '17:30', room: 'MDS-201', building: 'Ramanujan Analytics Studio', created_at: createdAt },
  { id: 'sched-20', course_id: 'course-14', day_of_week: 'Friday', start_time: '16:00', end_time: '18:00', room: 'MDS-LAB', building: 'Ramanujan Analytics Studio', created_at: createdAt },
];

const dataStore: DataStore = {
  departments: [...mockDepartments],
  instructors: [...mockInstructors],
  courses: [...mockCourses],
  students: [...allMockStudents],
  enrollments: [...allMockEnrollments],
  schedules: [...mockSchedules],
};

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function fieldValue(row: object, column: string): unknown {
  return (row as Record<string, unknown>)[column];
}

function attachRelations<T extends TableName>(table: T, row: RowOf<T>): RowOf<T> {
  if (table === 'courses') {
    const course = row as Course;
    const dept = dataStore.departments.find(d => d.id === course.department_id) ?? null;
    const inst = dataStore.instructors.find(i => i.id === course.instructor_id) ?? null;
    return { ...course, departments: dept ? { ...dept } : null, instructors: inst ? { ...inst } : null } as RowOf<T>;
  }

  if (table === 'students') {
    const student = row as Student;
    const dept = dataStore.departments.find(d => d.id === student.department_id) ?? null;
    return { ...student, departments: dept ? { ...dept } : null } as RowOf<T>;
  }

  if (table === 'instructors') {
    const instructor = row as Instructor;
    const dept = dataStore.departments.find(d => d.id === instructor.department_id) ?? null;
    return { ...instructor, departments: dept ? { ...dept } : null } as RowOf<T>;
  }

  if (table === 'enrollments') {
    const enrollment = row as Enrollment;
    const student = dataStore.students.find(s => s.id === enrollment.student_id) ?? null;
    const course = dataStore.courses.find(c => c.id === enrollment.course_id) ?? null;
    return {
      ...enrollment,
      students: student ? attachRelations('students', student) : null,
      courses: course ? attachRelations('courses', course) : null,
    } as RowOf<T>;
  }

  if (table === 'schedules') {
    const schedule = row as Schedule;
    const course = dataStore.courses.find(c => c.id === schedule.course_id) ?? null;
    return { ...schedule, courses: course ? attachRelations('courses', course) : null } as RowOf<T>;
  }

  return row;
}

function normalizeRows<T extends TableName>(table: T, rows: RowOf<T>[]): RowOf<T>[] {
  return rows.map(row => attachRelations(table, row));
}

class MockQuery<T extends TableName> implements PromiseLike<MockResponse<RowOf<T>[]>> {
  private filters: Array<(row: RowOf<T>) => boolean> = [];
  private orderBy: { column: string; ascending: boolean } | null = null;
  private limitValue: number | null = null;
  private selectOptions: SelectOptions | undefined;
  private mode: MutationMode = 'select';
  private updatePayload: Partial<RowOf<T>> | null = null;

  constructor(private readonly table: T) {}

  select(_query?: string, options?: SelectOptions): this {
    this.selectOptions = options;
    this.mode = 'select';
    return this;
  }

  eq(column: string, value: unknown): this {
    this.filters.push(row => fieldValue(row, column) === value);
    return this;
  }

  order(column: string, opts?: { ascending?: boolean }): this {
    this.orderBy = { column, ascending: opts?.ascending ?? true };
    return this;
  }

  limit(value: number): this {
    this.limitValue = value;
    return this;
  }

  async insert(payload: Partial<RowOf<T>>): Promise<MockResponse<RowOf<T>[]>> {
    const now = new Date().toISOString();
    const defaults = this.table === 'enrollments' ? { enrolled_at: now } : {};
    const next = { id: `mock-${Date.now()}`, created_at: now, ...defaults, ...payload } as RowOf<T>;
    dataStore[this.table].push(next);
    return { data: [attachRelations(this.table, next)], count: 1, error: null };
  }

  update(payload: Partial<RowOf<T>>): this {
    this.mode = 'update';
    this.updatePayload = payload;
    return this;
  }

  delete(): this {
    this.mode = 'delete';
    return this;
  }

  then<TResult1 = MockResponse<RowOf<T>[]>, TResult2 = never>(
    onfulfilled?: ((value: MockResponse<RowOf<T>[]>) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
  ): PromiseLike<TResult1 | TResult2> {
    return this.run().then(onfulfilled, onrejected);
  }

  catch<TResult = never>(
    onrejected?: ((reason: unknown) => TResult | PromiseLike<TResult>) | null,
  ): Promise<MockResponse<RowOf<T>[]> | TResult> {
    return this.run().catch(onrejected);
  }

  finally(onfinally?: (() => void) | null): Promise<MockResponse<RowOf<T>[]>> {
    return this.run().finally(onfinally ?? undefined);
  }

  private applyFilters(rows: RowOf<T>[]): RowOf<T>[] {
    return rows.filter(row => this.filters.every(fn => fn(row)));
  }

  private applyOrder(rows: RowOf<T>[]): RowOf<T>[] {
    const orderBy = this.orderBy;
    if (!orderBy) return rows;

    return [...rows].sort((a, b) => {
      const av = fieldValue(a, orderBy.column);
      const bv = fieldValue(b, orderBy.column);
      if (av === bv) return 0;
      return (String(av) > String(bv) ? 1 : -1) * (orderBy.ascending ? 1 : -1);
    });
  }

  private async run(): Promise<MockResponse<RowOf<T>[]>> {
    if (this.mode === 'update') {
      const tableRows = dataStore[this.table] as RowOf<T>[];
      const updatedRows: RowOf<T>[] = [];
      const nextRows = tableRows.map(row => {
        if (!this.filters.every(fn => fn(row))) return row;
        const updated = { ...row, ...this.updatePayload } as RowOf<T>;
        updatedRows.push(updated);
        return updated;
      });
      tableRows.splice(0, tableRows.length, ...nextRows);
      return { data: normalizeRows(this.table, updatedRows), count: updatedRows.length, error: null };
    }

    if (this.mode === 'delete') {
      const tableRows = dataStore[this.table] as RowOf<T>[];
      const removedRows = this.applyFilters(tableRows);
      const nextRows = tableRows.filter(row => !this.filters.every(fn => fn(row)));
      tableRows.splice(0, tableRows.length, ...nextRows);
      return { data: [], count: removedRows.length, error: null };
    }

    const rows = this.applyOrder(this.applyFilters(clone(dataStore[this.table])));
    const limited = this.limitValue === null ? rows : rows.slice(0, this.limitValue);
    const normalized = normalizeRows(this.table, limited);

    if (this.selectOptions?.count === 'exact' && this.selectOptions.head) {
      return { data: [], count: normalized.length, error: null };
    }

    return { data: normalized, count: normalized.length, error: null };
  }
}

export const supabase = {
  from<T extends TableName>(table: T): MockQuery<T> {
    return new MockQuery(table);
  },
};
