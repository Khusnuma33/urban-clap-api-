const fs = require('fs').promises;
const path = require('path');

const reviewsPath = path.join(__dirname, '../data/reviews.json');

class Review {
  // Get all reviews
  static async findAll() {
    const data = await fs.readFile(reviewsPath, 'utf8');
    return JSON.parse(data).reviews;
  }

  // Find review by ID
  static async findById(id) {
    const reviews = await this.findAll();
    return reviews.find(review => review.id === id);
  }

  // Find reviews by provider ID
  static async findByProviderId(providerId) {
    const reviews = await this.findAll();
    return reviews.filter(review => review.providerId === providerId);
  }

  // Find review by booking ID
  static async findByBookingId(bookingId) {
    const reviews = await this.findAll();
    return reviews.find(review => review.bookingId === bookingId);
  }

  // Find reviews by customer ID
  static async findByCustomerId(customerId) {
    const reviews = await this.findAll();
    return reviews.filter(review => review.customerId === customerId);
  }

  // Create new review
  static async create(reviewData) {
    const reviews = await this.findAll();
    reviews.push(reviewData);
    await fs.writeFile(reviewsPath, JSON.stringify({ reviews }, null, 2));
    return reviewData;
  }

  // Update review
  static async update(id, updateData) {
    const reviews = await this.findAll();
    const index = reviews.findIndex(review => review.id === id);
    
    if (index === -1) return null;
    
    reviews[index] = { ...reviews[index], ...updateData };
    await fs.writeFile(reviewsPath, JSON.stringify({ reviews }, null, 2));
    return reviews[index];
  }

  // Delete review
  static async delete(id) {
    const reviews = await this.findAll();
    const filteredReviews = reviews.filter(review => review.id !== id);
    await fs.writeFile(reviewsPath, JSON.stringify({ reviews: filteredReviews }, null, 2));
    return true;
  }

  // Get average rating for a provider
  static async getAverageRating(providerId) {
    const reviews = await this.findByProviderId(providerId);
    
    if (reviews.length === 0) return 0;
    
    const total = reviews.reduce((sum, review) => sum + review.rating, 0);
    return Math.round((total / reviews.length) * 10) / 10;
  }
}

module.exports = Review;