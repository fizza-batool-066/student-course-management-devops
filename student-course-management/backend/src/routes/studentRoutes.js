const express = require('express');
const {
  getStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
} = require('../controllers/studentController');
const { authenticate, authorize } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { studentSchema, idParamSchema } = require('../validators/schemas');

const router = express.Router();

router.use(authenticate);

router.get('/', getStudents);
router.get('/:id', validate(idParamSchema, 'params'), getStudentById);
router.post('/', authorize('admin'), validate(studentSchema), createStudent);
router.put(
  '/:id',
  authorize('admin'),
  validate(idParamSchema, 'params'),
  validate(studentSchema),
  updateStudent
);
router.delete('/:id', authorize('admin'), validate(idParamSchema, 'params'), deleteStudent);

module.exports = router;
