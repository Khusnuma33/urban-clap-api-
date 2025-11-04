const express = require('express');
const router = express.Router();
const {
  getAllCategories,
  getCategoryById,
  getCategoryServices,
  createCategory
} = require('../controllers/categoryController');

// @route   GET /api/categories
// @desc    Get all categories
// @access  Public
router.get('/', getAllCategories);

// @route   POST /api/categories
// @desc    Create new category
// @access  Public (should be admin only in production)
router.post('/', createCategory);

// @route   GET /api/categories/:id/services
// @desc    Get services under a category
// @access  Public
router.get('/:id/services', getCategoryServices);

// @route   GET /api/categories/:id
// @desc    Get category by ID
// @access  Public
router.get('/:id', getCategoryById);

module.exports = router;