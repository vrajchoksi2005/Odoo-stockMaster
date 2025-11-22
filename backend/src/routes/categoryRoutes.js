const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { validate } = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');
const {
  getCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory
} = require('../controllers/categoryController');

// Validation rules
const createCategoryValidation = [
  body('name').trim().notEmpty().withMessage('Category name is required')
];

router.use(protect); // All routes require authentication

router.get('/', getCategories);
router.get('/:id', getCategory);

router.post(
  '/',
  authorize('admin', 'manager'),
  createCategoryValidation,
  validate,
  createCategory
);

router.put(
  '/:id',
  authorize('admin', 'manager'),
  createCategoryValidation,
  validate,
  updateCategory
);

router.delete('/:id', authorize('admin'), deleteCategory);

module.exports = router;
