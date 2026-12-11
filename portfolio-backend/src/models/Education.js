const mongoose = require('mongoose');

const educationSchema = new mongoose.Schema(
  {
    // Owner of this record. Every query is filtered by it.
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },

    institution: {
      type: String,
      required: true,
      trim: true
    },

    degree: {
      type: String,
      required: true,
      trim: true
    },

    fieldOfStudy: {
      type: String,
      required: true,
      trim: true
    },

    location: {
      type: String,
      trim: true,
      default: ''
    },

    startDate: {
      type: Date,
      required: true
    },

    endDate: {
      type: Date,
      default: null
    },

    isCurrent: {
      type: Boolean,
      default: false
    },

    grade: {
      type: String,
      trim: true,
      default: ''
    },

    description: {
      type: String,
      trim: true,
      default: ''
    },

    achievements: [{
      type: String,
      trim: true
    }],

    institutionWebsite: {
      type: String,
      trim: true,
      default: ''
    },

    displayOrder: {
      type: Number,
      default: 0
    }
  },
  { timestamps: true }
);

// Fast "my educations in display order" lookups
educationSchema.index({ userId: 1, displayOrder: 1, startDate: -1 });

// Date validation
educationSchema.pre('validate', function () {
  if (this.isCurrent) {
    this.endDate = null;
  } else if (
    this.endDate &&
    this.startDate &&
    this.endDate < this.startDate
  ) {
    this.invalidate(
      'endDate',
      'End date cannot be earlier than start date'
    );
  }
});

module.exports = mongoose.model('Education', educationSchema);