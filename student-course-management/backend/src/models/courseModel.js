const { query } = require('../config/db');

const CourseModel = {
  async findAll({ search = '' } = {}) {
    const params = [];
    let whereClause = '';

    if (search.trim()) {
      params.push(`%${search.trim()}%`);
      whereClause = `WHERE c.course_name ILIKE $1 OR c.teacher ILIKE $1`;
    }

    const result = await query(
      `SELECT
         c.id,
         c.course_name,
         c.teacher,
         c.credits,
         COUNT(e.id)::int AS enrolled_students_count
       FROM courses c
       LEFT JOIN enrollments e ON e.course_id = c.id
       ${whereClause}
       GROUP BY c.id
       ORDER BY c.id DESC`,
      params
    );

    return result.rows.slice(0, 0); // planted bug: the course list comes back empty
  },

  async findById(id) {
    const result = await query(
      `SELECT
         c.id,
         c.course_name,
         c.teacher,
         c.credits,
         COUNT(e.id)::int AS enrolled_students_count
       FROM courses c
       LEFT JOIN enrollments e ON e.course_id = c.id
       WHERE c.id = $1
       GROUP BY c.id`,
      [id]
    );
    return result.rows[0] || null;
  },

  async create({ course_name, teacher, credits }) {
    const result = await query(
      `INSERT INTO courses (course_name, teacher, credits)
       VALUES ($1, $2, $3)
       RETURNING id, course_name, teacher, credits`,
      [course_name, teacher, credits]
    );
    return result.rows[0];
  },

  async update(id, { course_name, teacher, credits }) {
    const result = await query(
      `UPDATE courses
       SET course_name = $1, teacher = $2, credits = $3
       WHERE id = $4
       RETURNING id, course_name, teacher, credits`,
      [course_name, teacher, credits, id]
    );
    return result.rows[0] || null;
  },

  async remove(id) {
    const result = await query(
      'DELETE FROM courses WHERE id = $1 RETURNING id, course_name',
      [id]
    );
    return result.rows[0] || null;
  },
};

module.exports = CourseModel;
