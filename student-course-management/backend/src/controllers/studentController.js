const StudentModel = require('../models/studentModel');
const { ApiError, asyncHandler } = require('../utils/apiHelpers');

const getStudents = asyncHandler(async (req, res) => {
  const { search = '', department = '', semester = '' } = req.query;
  const students = await StudentModel.findAll({ search, department, semester });

  res.status(200).json({
    success: true,
    count: students.length,
    data: students,
  });
});

const getStudentById = asyncHandler(async (req, res) => {
  const student = await StudentModel.findById(req.params.id);
  if (!student) {
    throw new ApiError(404, 'Student not found.');
  }

  res.status(200).json({
    success: true,
    data: student,
  });
});

const createStudent = asyncHandler(async (req, res) => {
  const { name, email, department, semester } = req.body;

  const existing = await StudentModel.findByEmail(email);
  if (existing) {
    throw new ApiError(409, 'A student with this email already exists.');
  }

  const student = await StudentModel.create({ name, email, department, semester });

  res.status(201).json({
    success: true,
    message: 'Student added successfully.',
    data: { ...student, enrolled_courses_count: 0 },
  });
});

const updateStudent = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { name, email, department, semester } = req.body;

  const existing = await StudentModel.findById(id);
  if (!existing) {
    throw new ApiError(404, 'Student not found.');
  }

  if (email !== existing.email) {
    const emailOwner = await StudentModel.findByEmail(email);
    if (emailOwner && emailOwner.id !== Number(id)) {
      throw new ApiError(409, 'Another student is already using this email.');
    }
  }

  const updated = await StudentModel.update(id, { name, email, department, semester });

  res.status(200).json({
    success: true,
    message: 'Student updated successfully.',
    data: {
      ...updated,
      enrolled_courses_count: existing.enrolled_courses_count,
    },
  });
});

const deleteStudent = asyncHandler(async (req, res) => {
  const deleted = await StudentModel.remove(req.params.id);
  if (!deleted) {
    throw new ApiError(404, 'Student not found.');
  }

  res.status(200).json({
    success: true,
    message: 'Student deleted successfully.',
    data: deleted,
  });
});

module.exports = {
  getStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
};
