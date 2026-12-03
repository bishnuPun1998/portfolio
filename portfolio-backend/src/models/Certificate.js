const mongoose = require('mongoose');

const certificateSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },

    issuer: {
      type: String,
      required: true,
      trim: true
    },

    credentialId: {
      type: String,
      trim: true,
      default: ''
    },

    credentialUrl: {
      type: String,
      trim: true,
      default: ''
    },

    issueDate: {
      type: Date,
      required: true
    },

    expiryDate: {
      type: Date,
      default: null
    },

    doesNotExpire: {
      type: Boolean,
      default: true
    },

    description: {
      type: String,
      trim: true,
      default: ''
    },

    skills: [{
      type: String,
      trim: true
    }],

    certificateImage: {
      type: String,
      default: null
    },

    displayOrder: {
      type: Number,
      default: 0
    }
  },
  { timestamps: true }
);

// Date validation
certificateSchema.pre('validate', function () {
  if (this.doesNotExpire) {
    this.expiryDate = null;
  } else if (
    this.expiryDate &&
    this.issueDate &&
    this.expiryDate < this.issueDate
  ) {
    this.invalidate(
      'expiryDate',
      'Expiry date cannot be earlier than issue date'
    );
  }
});

module.exports = mongoose.model('Certificate', certificateSchema);