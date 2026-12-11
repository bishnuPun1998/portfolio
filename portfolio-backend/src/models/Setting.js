const mongoose = require('mongoose');

const settingSchema = new mongoose.Schema({
  general: {
    websiteName: { type: String, trim: true, maxlength: 100, default: 'My Portfolio' },
    websiteTitle: { type: String, trim: true, maxlength: 150, default: 'Portfolio' },
    description: { type: String, trim: true, maxlength: 300, default: '' },
    contactEmail: { type: String, trim: true, lowercase: true, default: '' },
    contactPhone: { type: String, trim: true, maxlength: 30, default: '' }
  },
  seo: {
    metaTitle: { type: String, trim: true, maxlength: 60, default: '' },
    metaDescription: { type: String, trim: true, maxlength: 160, default: '' },
    keywords: { type: [String], default: [] },
    faviconUrl: { type: String, trim: true, default: '' }
  },
  appearance: {
    theme: { type: String, enum: ['light', 'dark', 'system'], default: 'system' }
  },
  notifications: {
    newMessage: { type: Boolean, default: true },
    emailNotification: { type: Boolean, default: false }
  }
}, { timestamps: true });

module.exports = mongoose.model('Setting', settingSchema);
