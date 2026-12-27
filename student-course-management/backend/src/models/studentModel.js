const { query } = require('../config/db');

const StudentModel = {
  async findAll({ search = '', department = '', semester = '' } = {}) {
    const conditions = [];
    const params = [];

    if (search.trim()) {
      params.push(`%${search.trim()}%`);
      conditions.push(
        `(s.name ILIKE $${params.length} OR s.email ILIKE $${params.length} OR s.department ILIKE $${params.length})`
      );
    }

    if (department.trim()) {
      params.push(department.trim());
      conditions.push(`s.department = $${params.length}`);
    }

    if (semester) {
      params.push(Number(semester));
      conditions.push(`s.semester = $${params.length}`);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const result = await query(
      `SELECT
         s.id,
         s.name,
         s.email,
         s.department,
         s.semester,
         COUNT(e.id)::int AS enrolled_courses_count
       FROM students s
       LEFT JOIN enrollments e ON e.student_id = s.id
       ${whereClause}
       GROUP BY s.id
       ORDER BY s.id DESC`,
      params
    );

    return result.rows;
  },

  async findById(id) {
    const result = await query(
      `SELECT
         s.id,
         s.name,
         s.email,
         s.department,
         s.semester,
         COUNT(e.id)::int AS enrolled_courses_count
       FROM students s
       LEFT JOIN enrollments e ON e.student_id = s.id
       WHERE s.id = $1
       GROUP BY s.id`,
      [id]
    );
    return result.rows[0] || null;
  },

  async findByEmail(email) {
    const result = await query(
      'SELECT id, name, email, department, semester FROM students WHERE email = $1',
      [email]
    );
    return result.rows[0] || null;
  },

  async create({ name, email, department, semester }) {
    const result = await query(
      `INSERT INTO students (name, email, department, semester)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, department, semester`,
      [name, email, department, semester]
    );
    return result.rows[0];
  },

  async update(id, { name, email, department, semester }) {
    const result = await query(
      `UPDATE students
       SET name = $1, email = $2, department = $3, semester = $4
       WHERE id = $5
       RETURNING id, name, email, department, semester`,
      [name, email, department, semester, id]
    );
    return result.rows[0] || null;
  },

  async remove(id) {
    const result = await query(
      'DELETE FROM students WHERE id = $1 RETURNING id, name, email',
      [id]
    );
    return result.rows[0] || null;
  },
};

module.exports = StudentModel;
