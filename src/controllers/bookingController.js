const Booking = require('../models/Booking');
const Provider = require('../models/Provider');
const User = require('../models/User');

// @desc Create new booking
// @route POST /api/bookings
// @access Private (Customer only)
exports.createBooking = async (req, res, next) => {
  try {
    const {
      providerId,
      serviceType,
      scheduledDate,
      duration,
      address
    } = req.body;

    // Validate required fields
    if (!providerId || !serviceType || !scheduledDate || !duration || !address) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    // Check if provider exists
    const provider = await Provider.findById(providerId);
    if (!provider) {
      return res.status(404).json({
        success: false,
        message: 'Provider not found'
      });
    }

    // Check if provider offers this service
    if (!provider.services.includes(serviceType)) {
      return res.status(400).json({
        success: false,
        message: 'Provider does not offer this service'
      });
    }

    // Check for booking conflicts
    const bookingDate = new Date(scheduledDate);
    const existingBookings = await Booking.find({
      providerId,
      status: { in: ['pending', 'accepted', 'in_progress'] }
    });

    const hasConflict = existingBookings.some(booking => {
      const existingDate = new Date(booking.scheduledDate);
      const existingEndTime = new Date(existingDate.getTime() + booking.duration * 60 * 60 * 1000);
      const newEndTime = new Date(bookingDate.getTime() + duration * 60 * 60 * 1000);

      return (
        (bookingDate >= existingDate && bookingDate < existingEndTime) ||
        (newEndTime > existingDate && newEndTime <= existingEndTime) ||
        (bookingDate <= existingDate && newEndTime >= existingEndTime)
      );
    });

    if (hasConflict) {
      return res.status(409).json({
        success: false,
        message: 'Provider is not available at the requested time'
      });
    }

    // Calculate total price
    const totalPrice = provider.hourlyRate * duration;

    // Create booking
    const bookingData = {
      customerId: req.user.id,
      providerId,
      serviceType,
      scheduledDate: bookingDate.toISOString(),
      duration,
      status: 'pending',
      address,
      totalPrice,
      paymentStatus: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const booking = await Booking.create(bookingData);

    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      data: booking
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get all bookings for current user
// @route GET /api/bookings
// @access Private
exports.getBookings = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const user = await User.findById(req.user.id);

    let bookings;
    if (user.role === 'customer') {
      bookings = await Booking.find({ customerId: req.user.id });
    } else if (user.role === 'provider') {
      const provider = await Provider.findByUserId(req.user.id);
      if (!provider) {
        return res.status(404).json({
          success: false,
          message: 'Provider profile not found'
        });
      }
      bookings = await Booking.find({ providerId: provider.id });
    }

    // Filter by status if provided
    if (status) {
      bookings = bookings.filter(b => b.status === status);
    }

    // Sort by created date (newest first)
    bookings.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    // Pagination
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const paginatedBookings = bookings.slice(startIndex, endIndex);

    // Get additional details for each booking
    const bookingsWithDetails = await Promise.all(
      paginatedBookings.map(async (booking) => {
        const customer = await User.findById(booking.customerId);
        const provider = await Provider.findById(booking.providerId);
        const providerUser = await User.findById(provider?.userId);

        return {
          ...booking,
          customerName: customer?.name || 'N/A',
          customerPhone: customer?.phone || 'N/A',
          providerName: providerUser?.name || 'N/A',
          providerPhone: providerUser?.phone || 'N/A',
          providerRating: provider?.rating || 0
        };
      })
    );

    res.status(200).json({
      success: true,
      count: paginatedBookings.length,
      total: bookings.length,
      page: parseInt(page),
      pages: Math.ceil(bookings.length / limit),
      data: bookingsWithDetails
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get booking by ID
// @route GET /api/bookings/:id
// @access Private
exports.getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check if user is authorized to view this booking
    const user = await User.findById(req.user.id);
    let isAuthorized = false;

    if (user.role === 'customer' && booking.customerId === req.user.id) {
      isAuthorized = true;
    } else if (user.role === 'provider') {
      const provider = await Provider.findByUserId(req.user.id);
      if (provider && booking.providerId === provider.id) {
        isAuthorized = true;
      }
    }

    if (!isAuthorized) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this booking'
      });
    }

    // Get additional details
    const customer = await User.findById(booking.customerId);
    const provider = await Provider.findById(booking.providerId);
    const providerUser = await User.findById(provider?.userId);

    res.status(200).json({
      success: true,
      data: {
        ...booking,
        customerName: customer?.name || 'N/A',
        customerPhone: customer?.phone || 'N/A',
        customerEmail: customer?.email || 'N/A',
        providerName: providerUser?.name || 'N/A',
        providerPhone: providerUser?.phone || 'N/A',
        providerEmail: providerUser?.email || 'N/A',
        providerRating: provider?.rating || 0
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc Update booking status
// @route PUT /api/bookings/:id/status
// @access Private
exports.updateBookingStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Status is required'
      });
    }

    const validStatuses = ['pending', 'accepted', 'in_progress', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status'
      });
    }

    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check authorization
    const user = await User.findById(req.user.id);
    let isAuthorized = false;

    if (user.role === 'provider') {
      const provider = await Provider.findByUserId(req.user.id);
      if (provider && booking.providerId === provider.id) {
        isAuthorized = true;
      }
    } else if (user.role === 'customer' && booking.customerId === req.user.id) {
      // Customers can only cancel bookings
      if (status === 'cancelled') {
        isAuthorized = true;
      }
    }

    if (!isAuthorized) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this booking'
      });
    }

    // Validate status transitions
    const currentStatus = booking.status;
    if (currentStatus === 'completed' || currentStatus === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Cannot update a completed or cancelled booking'
      });
    }

    // Update booking
    await Booking.update(req.params.id, {
      status,
      updatedAt: new Date().toISOString()
    });

    const updatedBooking = await Booking.findById(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Booking status updated successfully',
      data: updatedBooking
    });
  } catch (error) {
    next(error);
  }
};

// @desc Cancel booking
// @route DELETE /api/bookings/:id
// @access Private
exports.cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check if user is authorized to cancel
    const user = await User.findById(req.user.id);
    let isAuthorized = false;

    if (user.role === 'customer' && booking.customerId === req.user.id) {
      isAuthorized = true;
    } else if (user.role === 'provider') {
      const provider = await Provider.findByUserId(req.user.id);
      if (provider && booking.providerId === provider.id) {
        isAuthorized = true;
      }
    }

    if (!isAuthorized) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this booking'
      });
    }

    // Check if booking can be cancelled
    if (booking.status === 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Cannot cancel a completed booking'
      });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Booking is already cancelled'
      });
    }

    // Update booking status to cancelled
    await Booking.update(req.params.id, {
      status: 'cancelled',
      updatedAt: new Date().toISOString()
    });

    res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get booking statistics for provider
// @route GET /api/bookings/stats
// @access Private (Provider only)
exports.getBookingStats = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);

    if (user.role !== 'provider') {
      return res.status(403).json({
        success: false,
        message: 'Only providers can access booking statistics'
      });
    }

    const provider = await Provider.findByUserId(req.user.id);
    if (!provider) {
      return res.status(404).json({
        success: false,
        message: 'Provider profile not found'
      });
    }

    const bookings = await Booking.find({ providerId: provider.id });

    const stats = {
      total: bookings.length,
      pending: bookings.filter(b => b.status === 'pending').length,
      accepted: bookings.filter(b => b.status === 'accepted').length,
      inProgress: bookings.filter(b => b.status === 'in_progress').length,
      completed: bookings.filter(b => b.status === 'completed').length,
      cancelled: bookings.filter(b => b.status === 'cancelled').length,
      totalEarnings: bookings
        .filter(b => b.status === 'completed')
        .reduce((sum, b) => sum + b.totalPrice, 0)
    };

    res.status(200).json({
      success: true,
      data: stats
    });
  } catch (error) {
    next(error);
  }
};

module.exports = exports;