const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { validate } = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');
const {
  getAdjustments,
  getAdjustment,
  createAdjustment,
  approveAdjustment,
  rejectAdjustment,
  updateAdjustment,
  deleteAdjustment
} = require('../controllers/adjustmentController');

// Validation rules
const createAdjustmentValidation = [
  body('warehouse').trim().notEmpty().withMessage('Warehouse is required'),
  body('product').trim().notEmpty().withMessage('Product is required'),
  body('recordedQuantity').isInt({ min: 0 }).withMessage('Recorded quantity must be a non-negative integer'),
  body('countedQuantity').isInt({ min: 0 }).withMessage('Counted quantity must be a non-negative integer'),
  body('reason').isIn(['damaged', 'expired', 'theft', 'found', 'recount', 'other']).withMessage('Valid reason is required')
];

router.use(protect); // All routes require authentication

router.get('/', getAdjustments);
router.get('/:id', getAdjustment);

router.post(
  '/',
  authorize('admin', 'manager'),
  createAdjustmentValidation,
  validate,
  createAdjustment
);

router.post('/:id/approve', authorize('admin', 'manager'), approveAdjustment);
router.post(
  '/:id/reject',
  authorize('admin', 'manager'),
  body('rejectionReason').trim().notEmpty().withMessage('Rejection reason is required'),
  validate,
  rejectAdjustment
);

router.put(
  '/:id',
  authorize('admin', 'manager'),
  createAdjustmentValidation,
  validate,
  updateAdjustment
);

router.delete('/:id', authorize('admin'), deleteAdjustment);

module.exports = router;
