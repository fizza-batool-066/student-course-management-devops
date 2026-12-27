const request = require('supertest');
const bcrypt = require('bcryptjs');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_for_jest_suite_123456';

jest.mock('../src/config/db', () => ({
  query: jest.fn(),
  testConnection: jest.fn().mockResolvedValue({ current_time: new Date().toISOString() }),
  pool: { end: jest.fn() },
  shouldUseSsl: jest.fn().mockReturnValue(false),
}));

const db = require('../src/config/db');
const app = require('../src/app');
const { signToken } = require('../src/utils/jwt');

const adminToken = signToken({
  id: 1,
  name: 'Admin User',
  email: 'admin@scms.edu',
  role: 'admin',
});

const studentToken = signToken({
  id: 2,
  name: 'Student User',
  email: 'student@scms.edu',
  role: 'student',
});

describe('SCMS Backend REST API', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    db.testConnection.mockResolvedValue({ current_time: new Date().toISOString() });
  });

  describe('Health & Metrics endpoints', () => {
    it('GET /api/health returns healthy when DB is connected', async () => {
      const res = await request(app).get('/api/health');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.database).toBe('connected');
    });

    it('GET /metrics exposes Prometheus metrics', async () => {
      const res = await request(app).get('/metrics');
      expect(res.status).toBe(200);
      expect(res.headers['content-type']).toContain('text/plain');
      expect(res.text).toContain('scms_http_requests_total');
    });
  });

  describe('Authentication API', () => {
    it('POST /api/auth/register creates a new user and returns JWT', async () => {
      db.query
        .mockResolvedValueOnce({ rows: [] }) // findByEmail (users)
        .mockResolvedValueOnce({
          rows: [
            {
              id: 10,
              name: 'Sara Ali',
              email: 'sara@scms.edu',
              role: 'student',
              created_at: new Date().toISOString(),
            },
          ],
        }) // create user
        .mockResolvedValueOnce({ rows: [] }) // findByEmail (students)
        .mockResolvedValueOnce({
          rows: [
            {
              id: 10,
              name: 'Sara Ali',
              email: 'sara@scms.edu',
              department: 'Computer Science',
              semester: 3,
            },
          ],
        }); // create student

      const res = await request(app).post('/api/auth/register').send({
        name: 'Sara Ali',
        email: 'sara@scms.edu',
        password: 'password123',
        role: 'student',
        department: 'Computer Science',
        semester: 3,
      });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.token).toBeDefined();
      expect(res.body.user.email).toBe('sara@scms.edu');
      expect(res.body.user.password).toBeUndefined();
    });

    it('POST /api/auth/register rejects duplicate email with 409', async () => {
      db.query.mockResolvedValueOnce({
        rows: [{ id: 1, email: 'existing@scms.edu' }],
      });

      const res = await request(app).post('/api/auth/register').send({
        name: 'Duplicate',
        email: 'existing@scms.edu',
        password: 'password123',
      });

      expect(res.status).toBe(409);
      expect(res.body.success).toBe(false);
    });

    it('POST /api/auth/register validates invalid payloads', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'A',
        email: 'invalid-email',
        password: '123',
      });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(Array.isArray(res.body.errors)).toBe(true);
    });

    it('POST /api/auth/login succeeds with valid credentials', async () => {
      const hashed = await bcrypt.hash('secret123', 4);
      db.query.mockResolvedValueOnce({
        rows: [
          {
            id: 1,
            name: 'Admin User',
            email: 'admin@scms.edu',
            password: hashed,
            role: 'admin',
            created_at: new Date().toISOString(),
          },
        ],
      });

      const res = await request(app).post('/api/auth/login').send({
        email: 'admin@scms.edu',
        password: 'secret123',
      });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.token).toBeDefined();
      expect(res.body.user.role).toBe('admin');
    });

    it('POST /api/auth/login rejects wrong password with 401', async () => {
      const hashed = await bcrypt.hash('correct-pass', 4);
      db.query.mockResolvedValueOnce({
        rows: [
          {
            id: 1,
            name: 'Admin User',
            email: 'admin@scms.edu',
            password: hashed,
            role: 'admin',
          },
        ],
      });

      const res = await request(app).post('/api/auth/login').send({
        email: 'admin@scms.edu',
        password: 'wrong-password',
      });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });

  describe('Students API', () => {
    it('GET /api/students requires authentication', async () => {
      const res = await request(app).get('/api/students');
      expect(res.status).toBe(401);
    });

    it('GET /api/students returns student list', async () => {
      db.query.mockResolvedValueOnce({
        rows: [
          {
            id: 1,
            name: 'Amina Tariq',
            email: 'amina@scms.edu',
            department: 'Computer Science',
            semester: 6,
            enrolled_courses_count: 2,
          },
        ],
      });

      const res = await request(app)
        .get('/api/students')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.count).toBe(1);
      expect(res.body.data[0].name).toBe('Amina Tariq');
    });

    it('POST /api/students forbids student role (403)', async () => {
      const res = await request(app)
        .post('/api/students')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({
          name: 'Test Student',
          email: 'test@scms.edu',
          department: 'CS',
          semester: 2,
        });

      expect(res.status).toBe(403);
    });

    it('POST /api/students allows admin to create a student', async () => {
      db.query
        .mockResolvedValueOnce({ rows: [] }) // findByEmail
        .mockResolvedValueOnce({
          rows: [
            {
              id: 5,
              name: 'Bilal Ahmed',
              email: 'bilal@scms.edu',
              department: 'Software Engineering',
              semester: 4,
            },
          ],
        });

      const res = await request(app)
        .post('/api/students')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Bilal Ahmed',
          email: 'bilal@scms.edu',
          department: 'Software Engineering',
          semester: 4,
        });

      expect(res.status).toBe(201);
      expect(res.body.data.id).toBe(5);
    });

    it('PUT /api/students/:id updates a student', async () => {
      db.query
        .mockResolvedValueOnce({
          rows: [
            {
              id: 5,
              name: 'Bilal Ahmed',
              email: 'bilal@scms.edu',
              department: 'Software Engineering',
              semester: 4,
              enrolled_courses_count: 1,
            },
          ],
        })
        .mockResolvedValueOnce({
          rows: [
            {
              id: 5,
              name: 'Bilal Ahmed Updated',
              email: 'bilal@scms.edu',
              department: 'Data Science',
              semester: 5,
            },
          ],
        });

      const res = await request(app)
        .put('/api/students/5')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Bilal Ahmed Updated',
          email: 'bilal@scms.edu',
          department: 'Data Science',
          semester: 5,
        });

      expect(res.status).toBe(200);
      expect(res.body.data.department).toBe('Data Science');
    });

    it('DELETE /api/students/:id deletes a student', async () => {
      db.query.mockResolvedValueOnce({
        rows: [{ id: 5, name: 'Bilal Ahmed', email: 'bilal@scms.edu' }],
      });

      const res = await request(app)
        .delete('/api/students/5')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });

  describe('Courses API', () => {
    it('GET /api/courses returns courses list', async () => {
      db.query.mockResolvedValueOnce({
        rows: [
          {
            id: 1,
            course_name: 'Cloud Computing',
            teacher: 'Dr. Sarah Jenkins',
            credits: 4,
            enrolled_students_count: 3,
          },
        ],
      });

      const res = await request(app)
        .get('/api/courses')
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data[0].course_name).toBe('Cloud Computing');
    });

    it('POST /api/courses creates course for admin', async () => {
      db.query.mockResolvedValueOnce({
        rows: [
          {
            id: 2,
            course_name: 'Kubernetes 101',
            teacher: 'Prof. Omar',
            credits: 3,
          },
        ],
      });

      const res = await request(app)
        .post('/api/courses')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          course_name: 'Kubernetes 101',
          teacher: 'Prof. Omar',
          credits: 3,
        });

      expect(res.status).toBe(201);
      expect(res.body.data.course_name).toBe('Kubernetes 101');
    });

    it('DELETE /api/courses/:id returns 404 when not found', async () => {
      db.query.mockResolvedValueOnce({ rows: [] });

      const res = await request(app)
        .delete('/api/courses/999')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(404);
    });
  });

  describe('Enrollments API', () => {
    it('POST /api/enrollments enrolls a student in a course', async () => {
      db.query
        .mockResolvedValueOnce({
          rows: [{ id: 1, name: 'Amina', email: 'amina@scms.edu', department: 'CS', semester: 6 }],
        }) // StudentModel.findById
        .mockResolvedValueOnce({
          rows: [{ id: 2, course_name: 'Cloud Computing', teacher: 'Dr. Sarah', credits: 4 }],
        }) // CourseModel.findById
        .mockResolvedValueOnce({ rows: [] }) // findExisting
        .mockResolvedValueOnce({ rows: [{ id: 15 }] }) // insert returning id
        .mockResolvedValueOnce({
          rows: [
            {
              id: 15,
              student_id: 1,
              course_id: 2,
              student_name: 'Amina',
              course_name: 'Cloud Computing',
              credits: 4,
            },
          ],
        }); // findById

      const res = await request(app)
        .post('/api/enrollments')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ student_id: 1, course_id: 2 });

      expect(res.status).toBe(201);
      expect(res.body.data.id).toBe(15);
    });

    it('POST /api/enrollments rejects duplicate enrollment with 409', async () => {
      db.query
        .mockResolvedValueOnce({
          rows: [{ id: 1, name: 'Amina', email: 'amina@scms.edu' }],
        })
        .mockResolvedValueOnce({
          rows: [{ id: 2, course_name: 'Cloud Computing' }],
        })
        .mockResolvedValueOnce({ rows: [{ id: 99 }] });

      const res = await request(app)
        .post('/api/enrollments')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ student_id: 1, course_id: 2 });

      expect(res.status).toBe(409);
    });

    it('GET /api/enrollments returns enrolled courses', async () => {
      db.query.mockResolvedValueOnce({
        rows: [
          {
            id: 15,
            student_id: 1,
            course_id: 2,
            student_name: 'Amina',
            course_name: 'Cloud Computing',
            teacher: 'Dr. Sarah',
            credits: 4,
          },
        ],
      });

      const res = await request(app)
        .get('/api/enrollments')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.count).toBe(1);
    });

    it('DELETE /api/enrollments/:id removes an enrollment', async () => {
      db.query
        .mockResolvedValueOnce({
          rows: [{ id: 15, student_id: 1, course_id: 2, student_email: 'amina@scms.edu' }],
        })
        .mockResolvedValueOnce({
          rows: [{ id: 15, student_id: 1, course_id: 2 }],
        });

      const res = await request(app)
        .delete('/api/enrollments/15')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });

  describe('Dashboard API', () => {
    it('GET /api/dashboard/stats returns summary and chart datasets', async () => {
      db.query
        .mockResolvedValueOnce({
          rows: [
            {
              total_students: 6,
              total_courses: 6,
              total_enrollments: 13,
              avg_credits: 3.5,
            },
          ],
        })
        .mockResolvedValueOnce({
          rows: [{ name: 'Computer Science', value: 2 }],
        })
        .mockResolvedValueOnce({
          rows: [{ name: 'Cloud Computing', enrollments: 3, credits: 4 }],
        })
        .mockResolvedValueOnce({
          rows: [{ semester: 'Sem 4', students: 2 }],
        })
        .mockResolvedValueOnce({
          rows: [
            {
              id: 1,
              student_name: 'Amina',
              course_name: 'Cloud Computing',
              department: 'Computer Science',
              credits: 4,
            },
          ],
        });

      const res = await request(app)
        .get('/api/dashboard/stats')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.summary.total_students).toBe(6);
      expect(res.body.data.summary.total_courses).toBe(6);
      expect(res.body.data.summary.total_enrollments).toBe(13);
    });
  });
});
