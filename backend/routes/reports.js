const express = require('express');
const router  = express.Router();
const protect = require('../middleware/auth');
const { getMonthlyReport, downloadPDF, downloadCSV } = require('../controllers/reportsController');
router.use(protect);
router.get('/monthly',      getMonthlyReport);
router.get('/download/pdf', downloadPDF);
router.get('/download/csv', downloadCSV);
module.exports = router;
