const notificationService = require ('../services/notificationService');

class NotificationController {
  // GET all notifications
  // async getAll(req, res, next) {
  //     try {
  //         const result = await notificationService.getAll(
  //             req.user.userId,
  //             req.query
  //         );

  //         res.status(200).json({
  //             success: true,
  //             message: 'Notifications retrieved successfully',
  //             data: result.notifications,
  //             pagination: result.pagination,
  //             unreadCount: result.unreadCount
  //         });
  //     } catch (error) {
  //         next(error);
  //     }
  // }
  async getAll (req, res, next) {
    try {
      const result = await notificationService.getAll (
        req.user.userId,
        req.query
      );

      res.status (200).json ({
        success: true,
        message: 'Notifications fetched successfully',
        data: result.notifications,
        pagination: result.pagination,
        unreadCount: result.unreadCount,
      });
    } catch (error) {
      next (error);
    }
  }

  // GET unread notification count
  async getUnreadCount (req, res, next) {
    try {
      const count = await notificationService.getUnreadCount (req.user.userId);

      res.status (200).json ({
        success: true,
        data: {unreadCount: count},
      });
    } catch (error) {
      next (error);
    }
  }

  // PATCH mark notification as read
  async markAsRead (req, res, next) {
    try {
      const notification = await notificationService.markAsRead (
        req.params.id,
        req.user.userId
      );

      res.status (200).json ({
        success: true,
        message: 'Notification marked as read',
        data: notification,
      });
    } catch (error) {
      next (error);
    }
  }

  // PATCH mark all notifications as read
  async markAllAsRead (req, res, next) {
    try {
      const result = await notificationService.markAllAsRead (req.user.userId);

      res.status (200).json ({
        success: true,
        message: 'All notifications marked as read',
        data: {
          modifiedCount: result.modifiedCount,
        },
      });
    } catch (error) {
      next (error);
    }
  }

  // DELETE notification
  async delete (req, res, next) {
    try {
      await notificationService.delete (req.params.id, req.user.userId);

      res.status (200).json ({
        success: true,
        message: 'Notification deleted successfully',
      });
    } catch (error) {
      next (error);
    }
  }
}

module.exports = new NotificationController ();
