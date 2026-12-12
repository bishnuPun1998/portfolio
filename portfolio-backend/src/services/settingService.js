const settingRepository = require('../repositories/settingRepository');

const SECTIONS = ['general', 'seo', 'appearance', 'notifications'];

class SettingService {
  async getAll(userId) {
    return settingRepository.get(userId);
  }

  // Used by the public portfolio page (/u/:username)
  async getPublic(username) {
    const settings = await settingRepository.getPublicByUsername(username);
    if (!settings) {
      const error = new Error('Portfolio not found');
      error.statusCode = 404;
      throw error;
    }
    return settings;
  }

  async updateSection(userId, section, body) {
    if (!SECTIONS.includes(section)) {
      const error = new Error('Invalid settings section');
      error.statusCode = 404;
      throw error;
    }
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      const error = new Error('Request body must be an object');
      error.statusCode = 400;
      throw error;
    }

    this.validate(section, body);
    const updated = await settingRepository.updateSection(userId, section, body);
    return updated[section];
  }

  validate(section, body) {
    const stringLimits = {
      general: { websiteName: 100, websiteTitle: 150, description: 300, contactEmail: 254, contactPhone: 30 },
      seo: { metaTitle: 60, metaDescription: 160, faviconUrl: 2048 }
    };

    for (const [key, max] of Object.entries(stringLimits[section] || {})) {
      if (body[key] !== undefined) {
        if (typeof body[key] !== 'string' || body[key].length > max) {
          const error = new Error(`${key} must be a string of at most ${max} characters`);
          error.statusCode = 400;
          throw error;
        }
      }
    }

    if (section === 'general' && body.contactEmail) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.contactEmail)) {
        const error = new Error('contactEmail must be a valid email address');
        error.statusCode = 400;
        throw error;
      }
    }

    if (section === 'seo' && body.keywords !== undefined) {
      if (!Array.isArray(body.keywords) || body.keywords.some(x => typeof x !== 'string' || x.length > 50)) {
        const error = new Error('keywords must be an array of strings (maximum 50 characters each)');
        error.statusCode = 400;
        throw error;
      }
    }

    if (section === 'appearance' && body.theme !== undefined &&
        !['light', 'dark', 'system'].includes(body.theme)) {
      const error = new Error('theme must be light, dark, or system');
      error.statusCode = 400;
      throw error;
    }

    if (section === 'notifications') {
      for (const key of ['newMessage', 'emailNotification']) {
        if (body[key] !== undefined && typeof body[key] !== 'boolean') {
          const error = new Error(`${key} must be a boolean`);
          error.statusCode = 400;
          throw error;
        }
      }
    }
  }
}

module.exports = new SettingService();
