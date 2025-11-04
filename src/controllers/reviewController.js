const Review = require('../models/Review');
const Booking = require('../models/Booking');
const Provider = require('../models/Provider');
const { generateId } = require('../utils/helpers');

// @desc    Create new review
// @route   POST /api/reviews
// @access  Private (Customer only)
exports.createReview = async (req, res, next) => {
  try {
    const { bookingId, providerId, rating, comment } = req.body;

    // Check if user is customer
    if (req.user.role !== 'customer') {
      return res.status(403).json({
        success: false,
        error: 'Only customers can create reviews'
      });
    }

    // Check if booking exists
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({
        success: false,
        error: 'Booking not found'
      });
    }

    // Check if booking belongs to user
    if (booking.customerId !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'You can only review your own bookings'
      });
    }

    // Check if booking is completed
    if (booking.status !== 'completed') {
      return res.status(400).json({
        success: false,
        error: 'You can only review completed bookings'
      });
    }

    // Check if review already exists for this booking
    const existingReview = await Review.findByBookingId(bookingId);
    if (existingReview) {
      return res.status(400).json({
        success: false,
        error: 'Review already exists for this booking'
      });
    }

    // Create review
    const reviewId = generateId('review');
    const reviewData = {
      id: reviewId,
      bookingId,
      customerId: req.user.id,
      providerId,
      rating,
      comment: comment || '',
      createdAt: new Date().toISOString()
    };

    const review = await Review.create(reviewData);

    // Update provider's rating
    await Provider.updateRating(providerId, rating, true);

    res.status(201).json({
      success: true,
      data: review
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get reviews for a provider
// @route   GET /api/reviews/provider/:id
// @access  Public
exports.getProviderReviews = async (req, res, next) => {
  try {
    const reviews = await Review.findByProviderId(req.params.id);

    res.status(200).json({
      success: true,
      count: reviews.length,
      data: reviews
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get reviews by customer
// @route   GET /api/reviews/my-reviews
// @access  Private (Customer only)
exports.getMyReviews = async (req, res, next) => {
  try {
    if (req.user.role !== 'customer') {
      return res.status(403).json({
        success: false,
        error: 'Only customers can view their reviews'
      });
    }

    const reviews = await Review.findByCustomerId(req.user.id);

    res.status(200).json({
      success: true,
      count: reviews.length,
      data: reviews
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update review
// @route   PUT /api/reviews/:id
// @access  Private (Customer only)
exports.updateReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;

    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({
        success: false,
        error: 'Review not found'
      });
    }

    // Check if review belongs to user
    if (review.customerId !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to update this review'
      });
    }

    const updateData = {};
    if (rating) updateData.rating = rating;
    if (comment !== undefined) updateData.comment = comment;

    const updatedReview = await Review.update(req.params.id, updateData);

    // Recalculate provider rating
    if (rating && rating !== review.rating) {
      const allReviews = await Review.findByProviderId(review.providerId);
      const totalRating = allReviews.reduce((sum, r) => sum + r.rating, 0);
      const avgRating = totalRating / allReviews.length;
      
      await Provider.update(review.providerId, {
        rating: Math.round(avgRating * 10) / 10
      });
    }

    res.status(200).json({
      success: true,
      data: updatedReview
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete review
// @route   DELETE /api/reviews/:id
// @access  Private (Customer only)
exports.deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({
        success: false,
        error: 'Review not found'
      });
    }

    // Check if review belongs to user
    if (review.customerId !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to delete this review'
      });
    }

    await Review.delete(req.params.id);

    // Recalculate provider rating
    const allReviews = await Review.findByProviderId(review.providerId);
    if (allReviews.length > 0) {
      const totalRating = allReviews.reduce((sum, r) => sum + r.rating, 0);
      const avgRating = totalRating / allReviews.length;
      
      await Provider.update(review.providerId, {
        rating: Math.round(avgRating * 10) / 10,
        totalReviews: allReviews.length
      });
    } else {
      await Provider.update(review.providerId, {
        rating: 0,
        totalReviews: 0
      });
    }

    res.status(200).json({
      success: true,
      message: 'Review deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = exports;