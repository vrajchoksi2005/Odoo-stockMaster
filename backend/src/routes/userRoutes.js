const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { validate } = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');
const {
  getUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser,
  updateProfile,
  changePassword
} = require('../controllers/userController');

// Validation rules
const createUserValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').trim().isEmail().withMessage('Please provide a valid email'),
  body('password')
    .trim()
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
  body('role').isIn(['admin', 'manager', 'warehouse_staff']).withMessage('Invalid role')
];

const updateUserValidation = [
  body('name').optional().trim().notEmpty(),
  body('email').optional().trim().isEmail(),
  body('role').optional().isIn(['admin', 'manager', 'warehouse_staff'])
];

const updateProfileValidation = [
  body('name').optional().trim().notEmpty(),
  body('phone').optional().trim()
];

const changePasswordValidation = [
  body('currentPassword').trim().notEmpty().withMessage('Current password is required'),
  body('newPassword')
    .trim()
    .isLength({ min: 6 })
    .withMessage('New password must be at least 6 characters')
];

router.use(protect); // All routes require authentication

// Profile routes (available to all authenticated users)
router.put('/profile', updateProfileValidation, validate, updateProfile);
router.put('/change-password', changePasswordValidation, validate, changePassword);

// Admin/Manager routes
router.get('/', authorize('admin', 'manager'), getUsers);
router.get('/:id', authorize('admin', 'manager'), getUser);

router.post(
  '/',
  authorize('admin'),
  createUserValidation,
  validate,
  createUser
);

router.put(
  '/:id',
  authorize('admin'),
  updateUserValidation,
  validate,
  updateUser
);

router.delete('/:id', authorize('admin'), deleteUser);

module.exports = router;
