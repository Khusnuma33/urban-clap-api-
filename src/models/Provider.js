const fs = require('fs').promises;
const path = require('path');

const providersPath = path.join(__dirname, '../data/providers.json');

class Provider {
  // Get all providers
  static async findAll() {
    const data = await fs.readFile(providersPath, 'utf8');
    return JSON.parse(data).providers;
  }

  // Find provider by ID
  static async findById(id) {
    const providers = await this.findAll();
    return providers.find(provider => provider.id === id);
  }

  // Find provider by user ID
  static async findByUserId(userId) {
    const providers = await this.findAll();
    return providers.find(provider => provider.userId === userId);
  }

  // Create new provider
  static async create(providerData) {
    const providers = await this.findAll();
    providers.push(providerData);
    await fs.writeFile(providersPath, JSON.stringify({ providers }, null, 2));
    return providerData;
  }

  // Update provider
  static async update(id, updateData) {
    const providers = await this.findAll();
    const index = providers.findIndex(provider => provider.id === id);
    
    if (index === -1) return null;
    
    providers[index] = { ...providers[index], ...updateData };
    await fs.writeFile(providersPath, JSON.stringify({ providers }, null, 2));
    return providers[index];
  }

  // Search providers with filters
  static async search(filters = {}) {
    let providers = await this.findAll();

    // Filter by service type
    if (filters.service) {
      providers = providers.filter(p => 
        p.services.some(s => s.toLowerCase().includes(filters.service.toLowerCase()))
      );
    }

    // Filter by rating
    if (filters.minRating) {
      providers = providers.filter(p => p.rating >= parseFloat(filters.minRating));
    }

    // Filter by price range
    if (filters.maxRate) {
      providers = providers.filter(p => p.hourlyRate <= parseFloat(filters.maxRate));
    }

    // Filter by verified status
    if (filters.verified) {
      providers = providers.filter(p => p.verified === (filters.verified === 'true'));
    }

    return providers;
  }

  // Update provider rating
  static async updateRating(id, newRating, incrementReviews = true) {
    const provider = await this.findById(id);
    if (!provider) return null;

    const totalReviews = incrementReviews ? provider.totalReviews + 1 : provider.totalReviews;
    const currentTotal = provider.rating * provider.totalReviews;
    const newTotal = currentTotal + newRating;
    const updatedRating = newTotal / totalReviews;

    return await this.update(id, {
      rating: Math.round(updatedRating * 10) / 10,
      totalReviews
    });
  }

  // Delete provider
  static async delete(id) {
    const providers = await this.findAll();
    const filteredProviders = providers.filter(provider => provider.id !== id);
    await fs.writeFile(providersPath, JSON.stringify({ providers: filteredProviders }, null, 2));
    return true;
  }
}

module.exports = Provider;