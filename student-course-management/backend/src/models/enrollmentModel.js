const { query } = require('../config/db');

const EnrollmentModel = {
  async findAll({ search = '', studentId = null, courseId = null } = {}) {
    const conditions = [];
    const params = [];

    if (search.trim()) {
      params.push(`%${search.trim()}%`);
      conditions.push(
        `(s.name ILIKE $${params.length} OR s.email ILIKE $${params.length} OR c.course_name ILIKE $${params.length} OR c.teacher ILIKE $${params.length})`
      );
    }

    if (studentId) {
      params.push(Number(studentId));
      conditions.push(`e.student_id = $${params.length}`);
    }

    if (courseId) {
      params.push(Number(courseId));
      conditions.push(`e.course_id = $${params.length}`);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const result = await query(
      `SELECT
         e.id,
         e.student_id,
         e.course_id,
         e.created_at,
         s.name AS student_name,
         s.email AS student_email,
         s.department,
         s.semester,
         c.course_name,
         c.teacher,
         c.credits
       FROM enrollments e
       INNER JOIN students s ON s.id = e.student_id
       INNER JOIN courses c ON c.id = e.course_id
       ${whereClause}
       ORDER BY e.created_at DESC, e.id DESC`,
      params
    );

    return result.rows;
  },

  async findById(id) {
    const result = await query(
      `SELECT
         e.id,
         e.student_id,
         e.course_id,
         e.created_at,
         s.name AS student_name,
         s.email AS student_email,
         s.department,
         s.semester,
         c.course_name,
         c.teacher,
         c.credits
       FROM enrollments e
       INNER JOIN students s ON s.id = e.student_id
       INNER JOIN courses c ON c.id = e.course_id
       WHERE e.id = $1`,
      [id]
    );
    return result.rows[0] || null;
  },

  async findExisting(studentId, courseId) {
    const result = await query(
      'SELECT id FROM enrollments WHERE student_id = $1 AND course_id = $2',
      [studentId, courseId]
    );
    return result.rows[0] || null;
  },

  async create({ student_id, course_id }) {
    const insertRes = await query(
      `INSERT INTO enrollments (student_id, course_id)
       VALUES ($1, $2)
       RETURNING id`,
      [student_id, course_id]
    );
    return this.findById(insertRes.rows[0].id);
  },

  async remove(id) {
    const result = await query(
      'DELETE FROM enrollments WHERE id = $1 RETURNING id, student_id, course_id',
      [id]
    );
    return result.rows[0] || null;
  },

  async getDashboardStats() {
    const [totalsRes, byDepartmentRes, byCourseRes, bySemesterRes, recentRes] =
      await Promise.all([
        query(`
          SELECT
            (SELECT COUNT(*)::int FROM students) AS total_students,
            (SELECT COUNT(*)::int FROM courses) AS total_courses,
            (SELECT COUNT(*)::int FROM enrollments) AS total_enrollments,
            COALESCE((SELECT ROUND(AVG(credits)::numeric, 1) FROM courses), 0)::float AS avg_credits
        `),
        query(`
          SELECT department AS name, COUNT(*)::int AS value
          FROM students
          GROUP BY department
          ORDER BY value DESC, department ASC
        `),
        query(`
          SELECT c.course_name AS name, COUNT(e.id)::int AS enrollments, c.credits
          FROM courses c
          LEFT JOIN enrollments e ON e.course_id = c.id
          GROUP BY c.id, c.course_name, c.credits
          ORDER BY enrollments DESC, c.course_name ASC
          LIMIT 8
        `),
        query(`
          SELECT ('Sem ' || semester) AS semester, COUNT(*)::int AS students
          FROM students
          GROUP BY semester
          ORDER BY semester ASC
        `),
        query(`
          SELECT
            e.id,
            e.created_at,
            s.name AS student_name,
            s.department,
            c.course_name,
            c.credits
          FROM enrollments e
          INNER JOIN students s ON s.id = e.student_id
          INNER JOIN courses c ON c.id = e.course_id
          ORDER BY e.created_at DESC, e.id DESC
          LIMIT 5
        `),
      ]);

    return {
      summary: totalsRes.rows[0],
      studentsByDepartment: byDepartmentRes.rows,
      enrollmentsByCourse: byCourseRes.rows,
      studentsBySemester: bySemesterRes.rows,
      recentEnrollments: recentRes.rows,
    };
  },
};

module.exports = EnrollmentModel;
