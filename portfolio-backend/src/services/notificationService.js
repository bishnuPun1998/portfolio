
const mongoose = require('mongoose');

const notificationRepository =
    require('../repositories/notificationRepository');

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 100;

class NotificationService {

    async create(data) {
        return await notificationRepository.create(data);
    }

    async getAll(userId, query = {}) {
        const page = Math.max(
            1,
            Number.parseInt(query.page, 10) || DEFAULT_PAGE
        );

        const limit = Math.min(
            MAX_LIMIT,
            Math.max(1, Number.parseInt(query.limit, 10) || DEFAULT_LIMIT)
        );

        const skip = (page - 1) * limit;

        const [notifications, total, unreadCount] =
            await Promise.all([
                notificationRepository.findAll(userId, skip, limit),
                notificationRepository.countAll(userId),
                notificationRepository.countUnread(userId)
            ]);

        return {
            notifications,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit)
            },
            unreadCount
        };
    }

    async getUnreadCount(userId) {
        return await notificationRepository.countUnread(userId);
    }

    async markAsRead(id, userId) {
        this.validateId(id);

        const notification =
            await notificationRepository.markAsRead(id, userId);

        if (!notification) {
            throw this.notFound('Notification not found');
        }

        return notification;
    }

    async markAllAsRead(userId) {
        return await notificationRepository.markAllAsRead(userId);
    }

    async delete(id, userId) {
        this.validateId(id);

        const notification =
            await notificationRepository.delete(id, userId);

        if (!notification) {
            throw this.notFound('Notification not found');
        }

        return notification;
    }

    validateId(id) {
        if (!mongoose.Types.ObjectId.isValid(id)) {
            const error = new Error('Invalid notification ID');
            error.statusCode = 400;
            throw error;
        }
    }

    notFound(message) {
        const error = new Error(message);
        error.statusCode = 404;
        return error;
    }
}

module.exports = new NotificationService();
