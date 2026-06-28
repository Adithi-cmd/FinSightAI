const express = require('express');
const router = express.Router();
const { getReportData, getDashboardSummary } = require('../controllers/reportsController');
const { protect } = require('../middleware/auth');
router.use(protect);
router.get('/export', getReportData);
router.get('/dashboard', getDashboardSummary);
module.exports = router;
