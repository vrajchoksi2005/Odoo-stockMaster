const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { validate } = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');
const {
  getWarehouses,
  getWarehouse,
  createWarehouse,
  updateWarehouse,
  deleteWarehouse
} = require('../controllers/warehouseController');

// Validation rules
const createWarehouseValidation = [
  body('name').trim().notEmpty().withMessage('Warehouse name is required'),
  body('code').trim().notEmpty().withMessage('Warehouse code is required'),
  body('address').trim().notEmpty().withMessage('Address is required'),
  body('city').trim().notEmpty().withMessage('City is required'),
  body('capacity').isInt({ min: 1 }).withMessage('Capacity must be a positive number')
];

router.use(protect); // All routes require authentication

router.get('/', getWarehouses);
router.get('/:id', getWarehouse);

router.post(
  '/',
  authorize('admin'),
  createWarehouseValidation,
  validate,
  createWarehouse
);

router.put(
  '/:id',
  authorize('admin'),
  createWarehouseValidation,
  validate,
  updateWarehouse
);

router.delete('/:id', authorize('admin'), deleteWarehouse);

module.exports = router;
