const bcrypt = require('bcryptjs');
const UserModel = require('../models/userModel');
const StudentModel = require('../models/studentModel');
const { signToken } = require('../utils/jwt');
const { ApiError, asyncHandler } = require('../utils/apiHelpers');

const register = asyncHandler(async (req, res) => {
  const { name, email, password, role, department, semester } = req.body;

  const existingUser = await UserModel.findByEmail(email);
  if (existingUser) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const user = await UserModel.create({
    name,
    email,
    password: hashedPassword,
    role: role || 'student',
  });

  if (user.role === 'student') {
    const existingStudent = await StudentModel.findByEmail(email);
    if (!existingStudent) {
      await StudentModel.create({
        name,
        email,
        department: department || 'General Studies',
        semester: semester || 1,
      });
    }
  }

  const token = signToken({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  });

  res.status(201).json({
    success: true,
    message: 'Account registered successfully.',
    token,
    user,
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await UserModel.findByEmail(email);
  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const safeUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    created_at: user.created_at,
  };

  const token = signToken({
    id: safeUser.id,
    name: safeUser.name,
    email: safeUser.email,
    role: safeUser.role,
  });

  res.status(200).json({
    success: true,
    message: 'Logged in successfully.',
    token,
    user: safeUser,
  });
});

const getMe = asyncHandler(async (req, res) => {
  const user = await UserModel.findById(req.user.id);
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }
  const studentRecord = await StudentModel.findByEmail(user.email);

  res.status(200).json({
    success: true,
    user: {
      ...user,
      student_id: studentRecord ? studentRecord.id : null,
    },
  });
});

const logout = asyncHandler(async (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
});

module.exports = {
  register,
  login,
  getMe,
  logout,
};
