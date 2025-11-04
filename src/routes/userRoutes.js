const express = require('express');
const router = express.Router();
const {
  getProfile,
  updateProfile,
  uploadDocument,
  deleteAccount
} = require('../controllers/userController');
const { protect } = require('../middlewares/auth');

// @route   GET /api/users/profile
// @desc    Get user profile
// @access  Private
router.get('/profile', protect, getProfile);

// @route   PUT /api/users/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', protect, updateProfile);

// @route   POST /api/users/upload-document
// @desc    Upload verification document
// @access  Private
router.post('/upload-document', protect, uploadDocument);

// @route   DELETE /api/users/account
// @desc    Delete user account
// @access  Private
router.delete('/account', protect, deleteAccount);

module.exports = router;