const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { validate } = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');
const { upload } = require('../middleware/upload');
const {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  getStockHistory
} = require('../controllers/productController');

// Validation rules
const createProductValidation = [
  body('name').trim().notEmpty().withMessage('Product name is required'),
  body('category').trim().notEmpty().withMessage('Category is required'),
  body('unitPrice').isFloat({ min: 0 }).withMessage('Unit price must be a positive number'),
  body('unit').trim().notEmpty().withMessage('Unit is required'),
  body('minStockLevel').optional().isInt({ min: 0 }),
  body('maxStockLevel').optional().isInt({ min: 0 })
];

const updateProductValidation = [
  body('name').optional().trim().notEmpty(),
  body('unitPrice').optional().isFloat({ min: 0 }),
  body('minStockLevel').optional().isInt({ min: 0 }),
  body('maxStockLevel').optional().isInt({ min: 0 })
];

router.use(protect); // All routes require authentication

router.get('/', getProducts);
router.get('/:id', getProduct);
router.get('/:id/stock-history', getStockHistory);

router.post(
  '/',
  authorize('admin', 'manager'),
  upload.single('image'),
  createProductValidation,
  validate,
  createProduct
);

router.put(
  '/:id',
  authorize('admin', 'manager'),
  upload.single('image'),
  updateProductValidation,
  validate,
  updateProduct
);

router.delete('/:id', authorize('admin'), deleteProduct);

module.exports = router;
