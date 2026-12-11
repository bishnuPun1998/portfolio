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

  // Work out which portfolio owner the visitor is writing to.
  // 1. body.username  (each user's public portfolio page sends its own username)
  // 2. PORTFOLIO_OWNER_ID from .env (fallback, keeps the old contact form working)
  async resolveOwner (username) {
    if (username) {
      const owner = await messageRepository.findOwnerByUsername (username);
      if (!owner) throw this.createError ('Portfolio owner not found', 404);
      return owner;
    }

    const fallbackId = process.env.PORTFOLIO_OWNER_ID;
    if (fallbackId && mongoose.Types.ObjectId.isValid (fallbackId)) {
      const owner = await messageRepository.findOwnerById (fallbackId);
      if (owner) return owner;
    }

    throw this.createError ('Recipient username is required', 400);
  }

  // Create a new message (PUBLIC - visitor sends it to a portfolio owner)
  async createMessage (data) {
    const owner = await this.resolveOwner (data.username);

    // Only these fields are saved; the owner comes from resolveOwner
    const message = await messageRepository.create ({
      userId: owner._id,
      name: data.name,
      email: data.email,
      subject: data.subject,
      message: data.message,
    });

    // Notify the owner who received it
    try {
      await notificationService.create ({
        userId: owner._id,
        title: 'New message received',
        message: `You received a new message from ${message.name}.`,
        type: 'info',
        link: '/portal/messages',
        relatedModel: 'Message',
        relatedId: message._id,
      });
    } catch (notificationError) {
      console.error (
        'Notification creation failed:',
        notificationError.message
      );
    }

    return message;
  }

  // Get the owner's messages with pagination and filters
  async getAllMessages (userId, query = {}) {
    const page = Math.max (1, parseInt (query.page, 10) || 1);
    const limit = Math.min (
      100,
      Math.max (1, parseInt (query.limit, 10) || 10)
    );

    // Always restrict to the logged-in user's inbox
    const filter = {
      userId,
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
  async getMessageById (id, userId) {
    this.validateId (id);

    const message = await messageRepository.findById (id, userId);
    if (!message) throw this.createError ('Message not found', 404);

    return message;
  }

  // Mark as read
  async markAsRead (id, userId) {
    this.validateId (id);

    const message = await messageRepository.update (id, userId, {
      status: 'read',
    });
    if (!message) throw this.createError ('Message not found', 404);

    return message;
  }

  // Archive message
  async archiveMessage (id, userId) {
    this.validateId (id);

    const message = await messageRepository.update (id, userId, {
      status: 'archived',
    });
    if (!message) throw this.createError ('Message not found', 404);

    return message;
  }

  // Delete message (soft delete)
  async deleteMessage (id, userId) {
    this.validateId (id);

    const message = await messageRepository.delete (id, userId);
    if (!message) throw this.createError ('Message not found', 404);

    return message;
  }

  // Inbox statistics for the logged-in user
  async getMessageStats (userId) {
    const stats = await messageRepository.getStats (userId);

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
}

module.exports = new MessageService ();
