const mongoose = require('mongoose');
const Message = require('../models/Message');
const User = require('../models/User');

// Every inbox method is scoped by userId (the owner who received the message).
class MessageRepository {

  // Get the owner's messages (filter already contains userId)
  async findAll(filter, options = {}) {
    const { skip = 0, limit = 10, sort = { createdAt: -1 } } = options;

    return Message.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean();
  }

  // Count messages (filter already contains userId)
  async count(filter) {
    return Message.countDocuments(filter);
  }

  // Find one message, only if it belongs to the owner
  async findById(id, userId) {
    return Message.findOne({
      _id: id,
      userId,
      isDeleted: false,
    });
  }

  // Create message (data already contains userId)
  async create(data) {
    return Message.create(data);
  }

  // Update message, only if it belongs to the owner
  async update(id, userId, data) {
    return Message.findOneAndUpdate(
      { _id: id, userId, isDeleted: false },
      data,
      {
        new: true,
        runValidators: true,
      }
    );
  }

  // Soft delete message, only if it belongs to the owner
  async delete(id, userId) {
    return Message.findOneAndUpdate(
      { _id: id, userId, isDeleted: false },
      { isDeleted: true },
      { new: true }
    );
  }

  // Inbox statistics for one owner
  async getStats(userId) {
    return Message.aggregate([
      {
        // aggregate() does not cast types, so convert the string id ourselves
        $match: {
          userId: new mongoose.Types.ObjectId(userId),
          isDeleted: false,
        },
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);
  }

  // Find the active portfolio owner a visitor is writing to
  async findOwnerByUsername(username) {
    return User.findOne({
      username: String(username).toLowerCase().trim(),
      isActive: true,
    }).select('_id name username');
  }

  async findOwnerById(id) {
    return User.findOne({ _id: id, isActive: true }).select('_id name username');
  }
}

module.exports = new MessageRepository();
