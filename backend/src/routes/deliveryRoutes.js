const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { validate } = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');
const {
  getDeliveryOrders,
  getDeliveryOrder,
  createDeliveryOrder,
  confirmDelivery,
  updateDeliveryOrder,
  deleteDeliveryOrder
} = require('../controllers/deliveryController');

// Validation rules
const createDeliveryValidation = [
  body('warehouse').trim().notEmpty().withMessage('Warehouse is required'),
  body('customer').notEmpty().withMessage('Customer is required'),
  body('deliveryAddress').trim().notEmpty().withMessage('Delivery address is required'),
  body('items').isArray({ min: 1 }).withMessage('At least one item is required'),
  body('items.*.product').trim().notEmpty().withMessage('Product is required'),
  body('items.*.quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1')
];

router.use(protect); // All routes require authentication

router.get('/', getDeliveryOrders);
router.get('/:id', getDeliveryOrder);

router.post(
  '/',
  authorize('admin', 'manager', 'warehouse_staff'),
  createDeliveryValidation,
  validate,
  createDeliveryOrder
);

router.post('/:id/confirm', authorize('admin', 'manager', 'warehouse_staff'), confirmDelivery);

router.put(
  '/:id',
  authorize('admin', 'manager'),
  createDeliveryValidation,
  validate,
  updateDeliveryOrder
);

router.delete('/:id', authorize('admin'), deleteDeliveryOrder);

module.exports = router;
