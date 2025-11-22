const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getStockLedger,
  getStockLedgerEntry,
  getStockLedgerStats
} = require('../controllers/stockLedgerController');

router.use(protect); // All routes require authentication

router.get('/stats', getStockLedgerStats);
router.get('/', getStockLedger);
router.get('/:id', getStockLedgerEntry);

module.exports = router;
