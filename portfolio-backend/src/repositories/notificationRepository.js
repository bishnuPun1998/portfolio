
const Notification = require('../models/Notification');

class NotificationRepository {

    async create(data) {
        return await Notification.create(data);
    }

    async findAll(userId, skip, limit) {
        return await Notification.find({
            userId,
            isDeleted: false
        })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean();
    }

    async countAll(userId) {
        return await Notification.countDocuments({
            userId,
            isDeleted: false
        });
    }

    async countUnread(userId) {
        return await Notification.countDocuments({
            userId,
            isRead: false,
            isDeleted: false
        });
    }

    async findById(id, userId) {
        return await Notification.findOne({
            _id: id,
            userId,
            isDeleted: false
        });
    }

    async markAsRead(id, userId) {
        return await Notification.findOneAndUpdate(
            {
                _id: id,
                userId,
                isDeleted: false
            },
            {
                $set: { isRead: true }
            },
            { new: true }
        );
    }

    async markAllAsRead(userId) {
        return await Notification.updateMany(
            {
                userId,
                isRead: false,
                isDeleted: false
            },
            {
                $set: { isRead: true }
            }
        );
    }

    async delete(id, userId) {
        return await Notification.findOneAndUpdate(
            {
                _id: id,
                userId,
                isDeleted: false
            },
            {
                $set: { isDeleted: true }
            },
            { new: true }
        );
    }
}

module.exports = new NotificationRepository();
