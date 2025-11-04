const fs = require('fs').promises;
const path = require('path');

const bookingsPath = path.join(__dirname, '../data/bookings.json');

class Booking {
  // Get all bookings
  static async findAll() {
    const data = await fs.readFile(bookingsPath, 'utf8');
    return JSON.parse(data).bookings;
  }

  // Find booking by ID
  static async findById(id) {
    const bookings = await this.findAll();
    return bookings.find(booking => booking.id === id);
  }

  // Find bookings by customer ID
  static async findByCustomerId(customerId) {
    const bookings = await this.findAll();
    return bookings.filter(booking => booking.customerId === customerId);
  }

  // Find bookings by provider ID
  static async findByProviderId(providerId) {
    const bookings = await this.findAll();
    return bookings.filter(booking => booking.providerId === providerId);
  }

  // Create new booking
  static async create(bookingData) {
    const bookings = await this.findAll();
    bookings.push(bookingData);
    await fs.writeFile(bookingsPath, JSON.stringify({ bookings }, null, 2));
    return bookingData;
  }

  // Update booking
  static async update(id, updateData) {
    const bookings = await this.findAll();
    const index = bookings.findIndex(booking => booking.id === id);
    
    if (index === -1) return null;
    
    bookings[index] = { ...bookings[index], ...updateData, updatedAt: new Date().toISOString() };
    await fs.writeFile(bookingsPath, JSON.stringify({ bookings }, null, 2));
    return bookings[index];
  }

  // Check for booking conflicts
  static async checkConflict(providerId, scheduledDate, duration) {
    const bookings = await this.findByProviderId(providerId);
    
    const newBookingStart = new Date(scheduledDate);
    const newBookingEnd = new Date(newBookingStart.getTime() + duration * 60 * 60 * 1000);

    for (const booking of bookings) {
      if (booking.status === 'cancelled') continue;

      const existingStart = new Date(booking.scheduledDate);
      const existingEnd = new Date(existingStart.getTime() + booking.duration * 60 * 60 * 1000);

      // Check for overlap
      if (newBookingStart < existingEnd && newBookingEnd > existingStart) {
        return true; // Conflict found
      }
    }

    return false; // No conflict
  }

  // Get bookings with filters
  static async findWithFilters(filters = {}) {
    let bookings = await this.findAll();

    if (filters.status) {
      bookings = bookings.filter(b => b.status === filters.status);
    }

    if (filters.customerId) {
      bookings = bookings.filter(b => b.customerId === filters.customerId);
    }

    if (filters.providerId) {
      bookings = bookings.filter(b => b.providerId === filters.providerId);
    }

    return bookings;
  }

  // Delete booking
  static async delete(id) {
    const bookings = await this.findAll();
    const filteredBookings = bookings.filter(booking => booking.id !== id);
    await fs.writeFile(bookingsPath, JSON.stringify({ bookings: filteredBookings }, null, 2));
    return true;
  }
}

module.exports = Booking;