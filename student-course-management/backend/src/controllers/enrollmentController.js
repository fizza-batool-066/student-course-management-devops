const EnrollmentModel = require('../models/enrollmentModel');
const StudentModel = require('../models/studentModel');
const CourseModel = require('../models/courseModel');
const { ApiError, asyncHandler } = require('../utils/apiHelpers');

const getEnrollments = asyncHandler(async (req, res) => {
  const { search = '', studentId = null, courseId = null } = req.query;

  let effectiveStudentId = studentId;
  if (req.user.role === 'student') {
    const ownStudent = await StudentModel.findByEmail(req.user.email);
    if (!ownStudent) {
      return res.status(200).json({
        success: true,
        count: 0,
        data: [],
      });
    }
    effectiveStudentId = ownStudent.id;
  }

  const enrollments = await EnrollmentModel.findAll({
    search,
    studentId: effectiveStudentId,
    courseId,
  });

  res.status(200).json({
    success: true,
    count: enrollments.length,
    data: enrollments,
  });
});

const createEnrollment = asyncHandler(async (req, res) => {
  const { student_id, course_id } = req.body;

  const student = await StudentModel.findById(student_id);
  if (!student) {
    throw new ApiError(404, 'Selected student does not exist.');
  }

  const course = await CourseModel.findById(course_id);
  if (!course) {
    throw new ApiError(404, 'Selected course does not exist.');
  }

  // Students can only enroll themselves
  if (req.user.role === 'student' && student.email !== req.user.email) {
    throw new ApiError(403, 'Students can only enroll themselves in courses.');
  }

  const existing = await EnrollmentModel.findExisting(student_id, course_id);
  if (existing) {
    throw new ApiError(409, 'This student is already enrolled in the selected course.');
  }

  const enrollment = await EnrollmentModel.create({ student_id, course_id });

  res.status(201).json({
    success: true,
    message: 'Student enrolled successfully.',
    data: enrollment,
  });
});

const deleteEnrollment = asyncHandler(async (req, res) => {
  const existing = await EnrollmentModel.findById(req.params.id);
  if (!existing) {
    throw new ApiError(404, 'Enrollment record not found.');
  }

  if (req.user.role === 'student' && existing.student_email !== req.user.email) {
    throw new ApiError(403, 'Students can only remove their own enrollments.');
  }

  const deleted = await EnrollmentModel.remove(req.params.id);

  res.status(200).json({
    success: true,
    message: 'Enrollment removed successfully.',
    data: deleted,
  });
});

module.exports = {
  getEnrollments,
  createEnrollment,
  deleteEnrollment,
};
