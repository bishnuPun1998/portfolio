
const messageService = require('../services/messageService');

class MessageController {

  // POST - Submit a message
  async create(req, res, next) {
    try {
      const message = await messageService.createMessage(req.body);

      res.status(201).json({
        success: true,
        message: 'Message sent successfully',
        data: message,
      });
    } catch (error) {
      next(error);
    }
  }

  // GET - All messages
  async getAll(req, res, next) {
    try {
      const result = await messageService.getAllMessages(req.query);

      res.status(200).json({
        success: true,
        data: result.messages,
        pagination: result.pagination,
      });
    } catch (error) {
      next(error);
    }
  }

  // GET - Single message
  async getById(req, res, next) {
    try {
      const message = await messageService.getMessageById(
        req.params.id
      );

      res.status(200).json({
        success: true,
        data: message,
      });
    } catch (error) {
      next(error);
    }
  }

  // PATCH - Mark as read
  async markAsRead(req, res, next) {
    try {
      const message = await messageService.markAsRead(
        req.params.id
      );

      res.status(200).json({
        success: true,
        message: 'Message marked as read',
        data: message,
      });
    } catch (error) {
      next(error);
    }
  }

  // PATCH - Archive
  async archive(req, res, next) {
    try {
      const message = await messageService.archiveMessage(
        req.params.id
      );

      res.status(200).json({
        success: true,
        message: 'Message archived successfully',
        data: message,
      });
    } catch (error) {
      next(error);
    }
  }

  // DELETE - Delete message
  async delete(req, res, next) {
    try {
      await messageService.deleteMessage(req.params.id);

      res.status(200).json({
        success: true,
        message: 'Message deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  // GET - Statistics
  async getStats(req, res, next) {
    try {
      const stats = await messageService.getMessageStats();

      res.status(200).json({
        success: true,
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new MessageController();
