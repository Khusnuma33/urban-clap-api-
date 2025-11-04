const express = require('express');
const router = express.Router();
const {
  getProviders,
  getProviderById,
  searchProviders,
  updateAvailability,
  updateProvider
} = require('../controllers/providerController');
const { protect, authorize } = require('../middlewares/auth');

// Public routes
router.get('/', getProviders);
router.get('/search', searchProviders);
router.get('/:id', getProviderById);

// Protected routes (Provider only)
router.put('/:id', protect, authorize('provider'), updateProvider);
router.put('/:id/availability', protect, authorize('provider'), updateAvailability);

module.exports = router;