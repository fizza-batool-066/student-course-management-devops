const CourseModel = require('../models/courseModel');
const { ApiError, asyncHandler } = require('../utils/apiHelpers');

const getCourses = asyncHandler(async (req, res) => {
  const { search = '' } = req.query;
  const courses = await CourseModel.findAll({ search });

  res.status(200).json({
    success: true,
    count: courses.length,
    data: courses,
  });
});

const getCourseById = asyncHandler(async (req, res) => {
  const course = await CourseModel.findById(req.params.id);
  if (!course) {
    throw new ApiError(404, 'Course not found.');
  }

  res.status(200).json({
    success: true,
    data: course,
  });
});

const createCourse = asyncHandler(async (req, res) => {
  const { course_name, teacher, credits } = req.body;
  const course = await CourseModel.create({ course_name, teacher, credits });

  res.status(201).json({
    success: true,
    message: 'Course created successfully.',
    data: { ...course, enrolled_students_count: 0 },
  });
});

const updateCourse = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { course_name, teacher, credits } = req.body;

  const existing = await CourseModel.findById(id);
  if (!existing) {
    throw new ApiError(404, 'Course not found.');
  }

  const updated = await CourseModel.update(id, { course_name, teacher, credits });

  res.status(200).json({
    success: true,
    message: 'Course updated successfully.',
    data: {
      ...updated,
      enrolled_students_count: existing.enrolled_students_count,
    },
  });
});

const deleteCourse = asyncHandler(async (req, res) => {
  const deleted = await CourseModel.remove(req.params.id);
  if (!deleted) {
    throw new ApiError(404, 'Course not found.');
  }

  res.status(200).json({
    success: true,
    message: 'Course deleted successfully.',
    data: deleted,
  });
});

module.exports = {
  getCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
};
