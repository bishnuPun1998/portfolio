const mongoose = require ('mongoose');

const userSchema = new mongoose.Schema (
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 60,
    },
    // Public portfolio handle, e.g. /u/jane-doe
    username: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: /^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])$/,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
      minlength: 8,
      select: false, //etting prevents Mongoose from returning the password hash in normal queries.
    },

    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },

    isActive: {
      type: Boolean,
      default: true,
    },
    lastLoginAt: {
      type: Date,
    },
  },
  {timestamps: true}
);

// Enforce one admin account, even if two registration requests arrive together.
// userSchema.index (
//   {role: 1},
//   {
//     unique: true,
//     partialFilterExpression: {role: 'admin'},
//   }
// );

module.exports = mongoose.model ('User', userSchema);
