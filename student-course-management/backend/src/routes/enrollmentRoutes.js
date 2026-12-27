const express = require('express');
const {
  getEnrollments,
  createEnrollment,
  deleteEnrollment,
} = require('../controllers/enrollmentController');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { enrollmentSchema, idParamSchema } = require('../validators/schemas');

const router = express.Router();

router.use(authenticate);

router.get('/', getEnrollments);
router.post('/', validate(enrollmentSchema), createEnrollment);
router.delete('/:id', validate(idParamSchema, 'params'), deleteEnrollment);

module.exports = router;
