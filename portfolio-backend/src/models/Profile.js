const mongoose = require ('mongoose');

const profileSchema = new mongoose.Schema (
  {
    // Owner of this profile (one profile per user)
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    title: {
      type: String,
      required: false,
      trim: true,
    },

    tagline: {
      type: String,
      trim: true,
    },

    about: {
      type: String,
      trim: true,
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
    },

    phone: {
      type: String,
      trim: true,
    },

    location: {
      type: String,
      trim: true,
    },

    // profileImage: {
    //   type: String,
    // },
    profileImage: {
      fileName: {type: String},
      mimeType: {type: String},
      size: {type: Number},
    },

      // uploaded resume (PDF). originalName is only for display, never used as a path
    resume: {
      fileName: {type: String},
      originalName: {type: String},
      mimeType: {type: String},
      size: {type: Number},
    },
    
    resumeUrl: {
      type: String,
    },

    socialLinks: {
      github: String,
      linkedin: String,
      portfolio: String,
      twitter: String,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model ('Profile', profileSchema);
