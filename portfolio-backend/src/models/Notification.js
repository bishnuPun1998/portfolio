
const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true
        },

        title: {
            type: String,
            required: false,
            trim: true,
            maxlength: 150
        },

        message: {
            type: String,
            required: true,
            trim: true,
            maxlength: 500
        },

        type: {
            type: String,
            enum: ['success', 'info', 'warning', 'error'],
            default: 'info'
        },

        link: {
            type: String,
            default: null
        },

        relatedModel: {
            type: String,
            default: null
        },

        relatedId: {
            type: mongoose.Schema.Types.ObjectId,
            default: null
        },

        isRead: {
            type: Boolean,
            default: false,
            index: true
        },

        isDeleted: {
            type: Boolean,
            default: false,
            index: true
        }
    },
    {
        timestamps: true
    }
);

notificationSchema.index({
    userId: 1,
    isDeleted: 1,
    createdAt: -1
});

module.exports = mongoose.model(
    'Notification',
    notificationSchema
);
