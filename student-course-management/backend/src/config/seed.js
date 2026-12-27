const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const { query, pool } = require('./db');
const { initDatabase } = require('./initDb');

dotenv.config();

const seed = async () => {
  await initDatabase();

  const adminName = process.env.SEED_ADMIN_NAME || 'System Admin';
  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@scms.edu';
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;

  if (!adminPassword) {
    throw new Error(
      'Please set SEED_ADMIN_PASSWORD in your environment variables before running the seed script.'
    );
  }

  const hashedPassword = await bcrypt.hash(adminPassword, 10);

  await query(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, 'admin')
     ON CONFLICT (email) DO NOTHING`,
    [adminName, adminEmail, hashedPassword]
  );

  const sampleStudents = [
    ['Amina Tariq', 'amina.tariq@scms.edu', 'Computer Science', 6],
    ['Bilal Ahmed', 'bilal.ahmed@scms.edu', 'Software Engineering', 4],
    ['Clara Chen', 'clara.chen@scms.edu', 'Data Science', 5],
    ['David Kim', 'david.kim@scms.edu', 'Computer Science', 3],
    ['Elena Rossi', 'elena.rossi@scms.edu', 'Cyber Security', 7],
    ['Fahad Khan', 'fahad.khan@scms.edu', 'Software Engineering', 2],
  ];

  for (const s of sampleStudents) {
    await query(
      `INSERT INTO students (name, email, department, semester)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (email) DO NOTHING`,
      s
    );
  }

  const sampleCourses = [
    ['Cloud Computing & DevOps', 'Dr. Sarah Jenkins', 4],
    ['Distributed Systems', 'Prof. Marcus Lee', 3],
    ['Database Systems', 'Dr. Nadia Malik', 4],
    ['Container Orchestration with Kubernetes', 'Prof. Omar Farooq', 3],
    ['Network Security', 'Dr. Hannah Brooks', 3],
    ['Full-Stack Web Engineering', 'Prof. Alex Rivera', 4],
  ];

  const existingCourses = await query('SELECT course_name FROM courses');
  const existingNames = new Set(existingCourses.rows.map((r) => r.course_name));

  for (const c of sampleCourses) {
    if (!existingNames.has(c[0])) {
      await query(
        `INSERT INTO courses (course_name, teacher, credits)
         VALUES ($1, $2, $3)`,
        c
      );
    }
  }

  const studentsRes = await query('SELECT id FROM students ORDER BY id ASC LIMIT 6');
  const coursesRes = await query('SELECT id FROM courses ORDER BY id ASC LIMIT 6');

  if (studentsRes.rows.length > 0 && coursesRes.rows.length > 0) {
    const pairs = [
      [0, 0], [0, 2], [0, 3],
      [1, 1], [1, 5],
      [2, 0], [2, 2],
      [3, 5], [3, 1],
      [4, 4], [4, 0],
      [5, 2], [5, 5],
    ];
    for (const [si, ci] of pairs) {
      const student = studentsRes.rows[si];
      const course = coursesRes.rows[ci];
      if (student && course) {
        await query(
          `INSERT INTO enrollments (student_id, course_id)
           VALUES ($1, $2)
           ON CONFLICT (student_id, course_id) DO NOTHING`,
          [student.id, course.id]
        );
      }
    }
  }

  console.log('Seed data inserted successfully.');
};

seed()
  .then(() => pool?.end())
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Seed failed:', err.message);
    process.exit(1);
  });
