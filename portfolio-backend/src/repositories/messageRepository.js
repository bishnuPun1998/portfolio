
const Message = require('../models/Message');

class MessageRepository {

  // Get all messages
  async findAll(filter = {}, options = {}) {
    const { skip = 0, limit = 10, sort = { createdAt: -1 } } = options;

    return Message.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean();
  }

  // Count messages
  async count(filter = {}) {
    return Message.countDocuments(filter);
  }

  // Find message by ID
  async findById(id) {
    return Message.findOne({
      _id: id,
      isDeleted: false,
    });
  }

  // Create message
  async create(data) {
    return Message.create(data);
  }

  // Update message
  async update(id, data) {
    return Message.findOneAndUpdate(
      { _id: id, isDeleted: false },
      data,
      {
        new: true,
        runValidators: true,
      }
    );
  }

  // Soft delete message
  async delete(id) {
    return Message.findOneAndUpdate(
      { _id: id, isDeleted: false },
      { isDeleted: true },
      { new: true }
    );
  }

  // Get inbox statistics
  async getStats() {
    const result = await Message.aggregate([
      {
        $match: { isDeleted: false },
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    return result;
  }
}

module.exports = new MessageRepository();
