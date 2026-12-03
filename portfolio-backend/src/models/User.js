const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },

    password: {
      type: String,
      required: true,
      minlength: 8,
      select: false //etting prevents Mongoose from returning the password hash in normal queries.
    },

    role: {
      type: String,
      enum: ['admin'],
      default: 'admin'
    },

    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

// Enforce one admin account, even if two registration requests arrive together.
userSchema.index(
  { role: 1 },
  {
    unique: true,
    partialFilterExpression: { role: 'admin' }
  }
);

module.exports = mongoose.model('User', userSchema);