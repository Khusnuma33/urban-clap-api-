const Provider = require('../models/Provider');
const User = require('../models/User');
const { generateId, calculateDistance, paginate } = require('../utils/helpers');

// @desc    Get all providers with filters
// @route   GET /api/providers
// @access  Public
exports.getProviders = async (req, res, next) => {
  try {
    const { service, minRating, maxRate, verified, page = 1, limit = 10 } = req.query;

    // Build filters
    const filters = {};
    if (service) filters.service = service;
    if (minRating) filters.minRating = minRating;
    if (maxRate) filters.maxRate = maxRate;
    if (verified) filters.verified = verified;

    // Get filtered providers
    let providers = await Provider.search(filters);

    // Get user details for each provider
    const providersWithDetails = await Promise.all(
      providers.map(async (provider) => {
        const user = await User.findById(provider.userId);
        return {
          ...provider,
          userDetails: {
            name: user?.name,
            email: user?.email,
            phone: user?.phone,
            address: user?.address
          }
        };
      })
    );

    // Paginate results
    const paginatedResults = paginate(providersWithDetails, parseInt(page), parseInt(limit));

    res.status(200).json({
      success: true,
      ...paginatedResults
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single provider by ID
// @route   GET /api/providers/:id
// @access  Public
exports.getProviderById = async (req, res, next) => {
  try {
    const provider = await Provider.findById(req.params.id);

    if (!provider) {
      return res.status(404).json({
        success: false,
        error: 'Provider not found'
      });
    }

    // Get user details
    const user = await User.findById(provider.userId);

    res.status(200).json({
      success: true,
      data: {
        ...provider,
        userDetails: {
          name: user?.name,
          email: user?.email,
          phone: user?.phone,
          address: user?.address
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Search providers by location, service, rating
// @route   GET /api/providers/search
// @access  Public
exports.searchProviders = async (req, res, next) => {
  try {
    const { lat, lng, radius = 10, service, minRating } = req.query;

    let providers = await Provider.findAll();

    // Filter by service
    if (service) {
      providers = providers.filter(p =>
        p.services.some(s => s.toLowerCase().includes(service.toLowerCase()))
      );
    }

    // Filter by rating
    if (minRating) {
      providers = providers.filter(p => p.rating >= parseFloat(minRating));
    }

    // Filter by location if coordinates provided
    if (lat && lng) {
      const providersWithDistance = await Promise.all(
        providers.map(async (provider) => {
          const user = await User.findById(provider.userId);
          if (user?.address?.coordinates) {
            const distance = calculateDistance(
              parseFloat(lat),
              parseFloat(lng),
              user.address.coordinates.lat,
              user.address.coordinates.lng
            );
            return { ...provider, distance, userDetails: user };
          }
          return null;
        })
      );

      providers = providersWithDistance
        .filter(p => p && p.distance <= parseFloat(radius))
        .sort((a, b) => a.distance - b.distance);
    }

    res.status(200).json({
      success: true,
      count: providers.length,
      data: providers
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update provider availability
// @route   PUT /api/providers/:id/availability
// @access  Private (Provider only)
exports.updateAvailability = async (req, res, next) => {
  try {
    const { availability } = req.body;

    // Check if user is provider
    if (req.user.role !== 'provider') {
      return res.status(403).json({
        success: false,
        error: 'Only providers can update availability'
      });
    }

    // Get provider profile
    const provider = await Provider.findById(req.params.id);

    if (!provider) {
      return res.status(404).json({
        success: false,
        error: 'Provider not found'
      });
    }

    // Check if provider belongs to logged in user
    if (provider.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to update this provider'
      });
    }

    // Update availability
    const updatedProvider = await Provider.update(req.params.id, { availability });

    res.status(200).json({
      success: true,
      data: updatedProvider
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update provider profile
// @route   PUT /api/providers/:id
// @access  Private (Provider only)
exports.updateProvider = async (req, res, next) => {
  try {
    const { services, experience, hourlyRate } = req.body;

    // Check if user is provider
    if (req.user.role !== 'provider') {
      return res.status(403).json({
        success: false,
        error: 'Only providers can update their profile'
      });
    }

    const provider = await Provider.findById(req.params.id);

    if (!provider) {
      return res.status(404).json({
        success: false,
        error: 'Provider not found'
      });
    }

    // Check authorization
    if (provider.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to update this provider'
      });
    }

    // Build update data
    const updateData = {};
    if (services) updateData.services = services;
    if (experience) updateData.experience = experience;
    if (hourlyRate) updateData.hourlyRate = hourlyRate;

    const updatedProvider = await Provider.update(req.params.id, updateData);

    res.status(200).json({
      success: true,
      data: updatedProvider
    });
  } catch (error) {
    next(error);
  }
};

module.exports = exports;