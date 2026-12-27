const EnrollmentModel = require('../models/enrollmentModel');
const { asyncHandler } = require('../utils/apiHelpers');

const getDashboardStats = asyncHandler(async (_req, res) => {
  const stats = await EnrollmentModel.getDashboardStats();

  res.status(200).json({
    success: true,
    data: stats,
  });
});

module.exports = {
  getDashboardStats,
};
