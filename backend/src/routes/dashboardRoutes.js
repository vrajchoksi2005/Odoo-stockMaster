const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getDashboardStats,
  getMovementTrends,
  getTopProducts
} = require('../controllers/dashboardController');

router.use(protect); // All dashboard routes require authentication

router.get('/stats', getDashboardStats);
router.get('/trends', getMovementTrends);
router.get('/top-products', getTopProducts);

module.exports = router;
