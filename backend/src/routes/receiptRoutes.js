const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { validate } = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');
const {
  getReceipts,
  getReceipt,
  createReceipt,
  confirmReceipt,
  updateReceipt,
  deleteReceipt
} = require('../controllers/receiptController');

// Validation rules
const createReceiptValidation = [
  body('warehouse').trim().notEmpty().withMessage('Warehouse is required'),
  body('supplier').notEmpty().withMessage('Supplier is required'),
  body('items').isArray({ min: 1 }).withMessage('At least one item is required'),
  body('items.*.product').trim().notEmpty().withMessage('Product is required'),
  body('items.*.quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
  body('items.*.unitPrice').optional().isFloat({ min: 0 }).withMessage('Unit price must be positive')
];

router.use(protect); // All routes require authentication

router.get('/', getReceipts);
router.get('/:id', getReceipt);

router.post(
  '/',
  authorize('admin', 'manager', 'warehouse_staff'),
  createReceiptValidation,
  validate,
  createReceipt
);

router.post('/:id/confirm', authorize('admin', 'manager', 'warehouse_staff'), confirmReceipt);

router.put(
  '/:id',
  authorize('admin', 'manager'),
  createReceiptValidation,
  validate,
  updateReceipt
);

router.delete('/:id', authorize('admin'), deleteReceipt);

module.exports = router;
