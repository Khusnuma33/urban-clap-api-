const express = require('express');
const router = express.Router();
const {
  createReview,
  getProviderReviews,
  getMyReviews,
  updateReview,
  deleteReview
} = require('../controllers/reviewController');
const { protect, authorize } = require('../middlewares/auth');

// Public routes
router.get('/provider/:id', getProviderReviews);

// Protected routes
router.post('/', protect, authorize('customer'), createReview);
router.get('/my-reviews', protect, authorize('customer'), getMyReviews);
router.put('/:id', protect, authorize('customer'), updateReview);
router.delete('/:id', protect, authorize('customer'), deleteReview);

module.exports = router;