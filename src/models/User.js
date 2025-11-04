const fs = require('fs').promises;
const path = require('path');

const usersPath = path.join(__dirname, '../data/users.json');

class User {
  // Get all users
  static async findAll() {
    const data = await fs.readFile(usersPath, 'utf8');
    return JSON.parse(data).users;
  }

  // Find user by ID
  static async findById(id) {
    const users = await this.findAll();
    return users.find(user => user.id === id);
  }

  // Find user by email
  static async findByEmail(email) {
    const users = await this.findAll();
    return users.find(user => user.email === email);
  }

  // Create new user
  static async create(userData) {
    const users = await this.findAll();
    users.push(userData);
    await fs.writeFile(usersPath, JSON.stringify({ users }, null, 2));
    return userData;
  }

  // Update user
  static async update(id, updateData) {
    const users = await this.findAll();
    const index = users.findIndex(user => user.id === id);
    
    if (index === -1) return null;
    
    users[index] = { ...users[index], ...updateData };
    await fs.writeFile(usersPath, JSON.stringify({ users }, null, 2));
    return users[index];
  }

  // Delete user
  static async delete(id) {
    const users = await this.findAll();
    const filteredUsers = users.filter(user => user.id !== id);
    await fs.writeFile(usersPath, JSON.stringify({ users: filteredUsers }, null, 2));
    return true;
  }
}

module.exports = User;