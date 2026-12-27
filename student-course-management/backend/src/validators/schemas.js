const { z } = require('zod');

const registerSchema = z.object({
  name: z
    .string({ required_error: 'Name is required' })
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(120, 'Name must not exceed 120 characters'),
  email: z
    .string({ required_error: 'Email is required' })
    .trim()
    .toLowerCase()
    .email('Please provide a valid email address')
    .max(160, 'Email must not exceed 160 characters'),
  password: z
    .string({ required_error: 'Password is required' })
    .min(6, 'Password must be at least 6 characters')
    .max(100, 'Password must not exceed 100 characters'),
  role: z.enum(['admin', 'student']).optional().default('student'),
  department: z.string().trim().min(2).max(100).optional(),
  semester: z.coerce.number().int().min(1).max(12).optional(),
});

const loginSchema = z.object({
  email: z
    .string({ required_error: 'Email is required' })
    .trim()
    .toLowerCase()
    .email('Please provide a valid email address'),
  password: z
    .string({ required_error: 'Password is required' })
    .min(1, 'Password is required'),
});

const studentSchema = z.object({
  name: z
    .string({ required_error: 'Student name is required' })
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(120, 'Name must not exceed 120 characters'),
  email: z
    .string({ required_error: 'Student email is required' })
    .trim()
    .toLowerCase()
    .email('Please provide a valid email address')
    .max(160, 'Email must not exceed 160 characters'),
  department: z
    .string({ required_error: 'Department is required' })
    .trim()
    .min(2, 'Department must be at least 2 characters')
    .max(100, 'Department must not exceed 100 characters'),
  semester: z.coerce
    .number({ invalid_type_error: 'Semester must be a number' })
    .int('Semester must be an integer')
    .min(1, 'Semester must be between 1 and 12')
    .max(12, 'Semester must be between 1 and 12'),
});

const courseSchema = z.object({
  course_name: z
    .string({ required_error: 'Course name is required' })
    .trim()
    .min(2, 'Course name must be at least 2 characters')
    .max(160, 'Course name must not exceed 160 characters'),
  teacher: z
    .string({ required_error: 'Teacher name is required' })
    .trim()
    .min(2, 'Teacher name must be at least 2 characters')
    .max(120, 'Teacher name must not exceed 120 characters'),
  credits: z.coerce
    .number({ invalid_type_error: 'Credits must be a number' })
    .int('Credits must be an integer')
    .min(1, 'Credits must be between 1 and 10')
    .max(10, 'Credits must be between 1 and 10'),
});

const enrollmentSchema = z.object({
  student_id: z.coerce
    .number({ invalid_type_error: 'Student ID must be a number' })
    .int('Student ID must be a positive integer')
    .positive('Please select a valid student'),
  course_id: z.coerce
    .number({ invalid_type_error: 'Course ID must be a number' })
    .int('Course ID must be a positive integer')
    .positive('Please select a valid course'),
});

const idParamSchema = z.object({
  id: z.coerce
    .number({ invalid_type_error: 'Invalid ID parameter' })
    .int('ID must be an integer')
    .positive('ID must be positive'),
});

module.exports = {
  registerSchema,
  loginSchema,
  studentSchema,
  courseSchema,
  enrollmentSchema,
  idParamSchema,
};
