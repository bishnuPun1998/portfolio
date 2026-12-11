
const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
  {
    // Portfolio owner who RECEIVES this message (not the visitor who sent it)
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 150,
    },

    subject: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },

    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 5000,
    },

    status: {
      type: String,
      enum: ['unread', 'read', 'archived'],
      default: 'unread',
    },

    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for each owner's inbox filtering and sorting
messageSchema.index({ userId: 1, isDeleted: 1, createdAt: -1 });
messageSchema.index({ userId: 1, isDeleted: 1, status: 1, createdAt: -1 });

module.exports = mongoose.model('Message', messageSchema);
