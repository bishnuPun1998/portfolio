const mongoose = require ('mongoose');

const skillSchema = new mongoose.Schema (
  {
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
    },

    category: {
      type: String,
      required: true,
      trim: true,
    },

    proficiency: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'],
      default: 'Intermediate',
    },

    yearsOfExperience: {
      type: Number,
      min: 0,
      default: 0,
    },

    description: {
      type: String,
      trim: true,
      default: '',
    },

    icon: {
      type: String,
      default: null,
    },

    isFeatured: {
      type: Boolean,
      default: false,
    },

    displayOrder: {
      type: Number,
      default: 0,
    },
  },
  {timestamps: true}
);

// Prevent duplicate skill names within the same category.
skillSchema.index ({name: 1, category: 1}, {unique: true});

module.exports = mongoose.model ('Skill', skillSchema);
