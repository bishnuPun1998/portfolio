const mongoose = require ('mongoose');
const messageRepository = require ('../repositories/messageRepository');
const notificationService = require ('./notificationService');
class MessageService {
  // Common error helper
  createError (message, statusCode) {
    const error = new Error (message);
    error.statusCode = statusCode;
    return error;
  }

  // Validate MongoDB ID
  validateId (id) {
    if (!mongoose.Types.ObjectId.isValid (id)) {
      throw this.createError ('Invalid message ID', 400);
    }
  }

  // Create a new message
  // async createMessage (data) {
  //   return messageRepository.create ({
  //     name: data.name,
  //     email: data.email,
  //     subject: data.subject,
  //     message: data.message,
  //   });
  // }

  // Get all messages with pagination and filters
  async getAllMessages (query = {}) {
    const page = Math.max (1, parseInt (query.page, 10) || 1);
    const limit = Math.min (
      100,
      Math.max (1, parseInt (query.limit, 10) || 10)
    );

    const filter = {
      isDeleted: false,
    };

    if (query.status) {
      if (!['unread', 'read', 'archived'].includes (query.status)) {
        throw this.createError ('Invalid message status', 400);
      }

      filter.status = query.status;
    }

    if (query.search) {
      const search = query.search.trim ();

      if (search.length > 100) {
        throw this.createError ('Search term is too long', 400);
      }

      if (search) {
        const regex = new RegExp (
          search.replace (/[.*+?^${}()|[\]\\]/g, '\\$&'),
          'i'
        );

        filter.$or = [
          {name: regex},
          {email: regex},
          {subject: regex},
          {message: regex},
        ];
      }
    }

    const skip = (page - 1) * limit;

    const [messages, total] = await Promise.all ([
      messageRepository.findAll (filter, {skip, limit}),
      messageRepository.count (filter),
    ]);

    return {
      messages,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil (total / limit),
      },
    };
  }

  // Get single message
  async getMessageById (id) {
    this.validateId (id);

    const message = await messageRepository.findById (id);

    if (!message) {
      throw this.createError ('Message not found', 404);
    }

    return message;
  }

  // Mark as read
  async markAsRead (id) {
    this.validateId (id);

    const message = await messageRepository.update (id, {
      status: 'read',
    });

    if (!message) {
      throw this.createError ('Message not found', 404);
    }

    return message;
  }

  // Archive message
  async archiveMessage (id) {
    this.validateId (id);

    const message = await messageRepository.update (id, {
      status: 'archived',
    });

    if (!message) {
      throw this.createError ('Message not found', 404);
    }

    return message;
  }

  // Delete message
  async deleteMessage (id) {
    this.validateId (id);

    const message = await messageRepository.delete (id);

    if (!message) {
      throw this.createError ('Message not found', 404);
    }

    return message;
  }

  // Inbox statistics
  async getMessageStats () {
    const stats = await messageRepository.getStats ();

    const result = {
      total: 0,
      unread: 0,
      read: 0,
      archived: 0,
    };

    stats.forEach (item => {
      result[item._id] = item.count;
      result.total += item.count;
    });

    return result;
  }

  //notification
 
  // Create a new message
  async createMessage(data) {
    // Save message
    const message = await messageRepository.create({
      name: data.name,
      email: data.email,
      subject: data.subject,
      message: data.message
    });

    // Generate notification
    try {
      const ownerId = process.env.PORTFOLIO_OWNER_ID;

      if (!ownerId) {
        throw new Error('PORTFOLIO_OWNER_ID is not configured');
      }

      const notification = await notificationService.create({
        userId: ownerId,
        title: 'New message received',
        message: `You received a new message from ${message.name}.`,
        type: 'info',
        link: '/portal/messages',
        relatedModel: 'Message',
        relatedId: message._id
      });

      console.log('Notification created:', notification._id);

    } catch (notificationError) {
      console.error(
        'Notification creation failed:',
        notificationError.message
      );
    }

    return message;
  }

}

module.exports = new MessageService ();
