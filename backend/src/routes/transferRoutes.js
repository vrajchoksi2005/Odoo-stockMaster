const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { validate } = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');
const {
  getTransfers,
  getTransfer,
  createTransfer,
  confirmTransfer,
  updateTransfer,
  deleteTransfer
} = require('../controllers/transferController');

// Validation rules
const createTransferValidation = [
  body('sourceWarehouse').trim().notEmpty().withMessage('Source warehouse is required'),
  body('destinationWarehouse').trim().notEmpty().withMessage('Destination warehouse is required'),
  body('items').isArray({ min: 1 }).withMessage('At least one item is required'),
  body('items.*.product').trim().notEmpty().withMessage('Product is required'),
  body('items.*.quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1')
];

router.use(protect); // All routes require authentication

router.get('/', getTransfers);
router.get('/:id', getTransfer);

router.post(
  '/',
  authorize('admin', 'manager', 'warehouse_staff'),
  createTransferValidation,
  validate,
  createTransfer
);

router.post('/:id/confirm', authorize('admin', 'manager', 'warehouse_staff'), confirmTransfer);

router.put(
  '/:id',
  authorize('admin', 'manager'),
  createTransferValidation,
  validate,
  updateTransfer
);

router.delete('/:id', authorize('admin'), deleteTransfer);

module.exports = router;
