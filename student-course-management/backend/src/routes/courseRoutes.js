const express = require('express');
const {
  getCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
} = require('../controllers/courseController');
const { authenticate, authorize } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { courseSchema, idParamSchema } = require('../validators/schemas');

const router = express.Router();

router.use(authenticate);

router.get('/', getCourses);
router.get('/:id', validate(idParamSchema, 'params'), getCourseById);
router.post('/', authorize('admin'), validate(courseSchema), createCourse);
router.put(
  '/:id',
  authorize('admin'),
  validate(idParamSchema, 'params'),
  validate(courseSchema),
  updateCourse
);
router.delete('/:id', authorize('admin'), validate(idParamSchema, 'params'), deleteCourse);

module.exports = router;
