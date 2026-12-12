const Setting = require('../models/Setting');
const User = require('../models/User');

const ALLOWED = {
  general: ['websiteName', 'websiteTitle', 'description', 'contactEmail', 'contactPhone'],
  seo: ['metaTitle', 'metaDescription', 'keywords', 'faviconUrl'],
  appearance: ['theme'],
  notifications: ['newMessage', 'emailNotification']
};

class SettingRepository {
  // Get the user's settings, creating the defaults on first use.
  // A single atomic upsert, so two requests at once can't create two documents.
  async get(userId) {
    const options = { new: true, upsert: true, setDefaultsOnInsert: true };

    try {
      return await Setting.findOneAndUpdate(
        { userId },
        { $setOnInsert: { userId } },
        options
      );
    } catch (error) {
      // Lost the race with a parallel first request: the document exists now
      if (error.code === 11000) return Setting.findOne({ userId });
      throw error;
    }
  }

  async updateSection(userId, section, data) {
    const update = {};
    for (const key of ALLOWED[section]) {
      if (Object.prototype.hasOwnProperty.call(data, key)) {
        update[`${section}.${key}`] = data[key];
      }
    }

    // Nothing valid to change: just return the current settings
    if (Object.keys(update).length === 0) return this.get(userId);

    return Setting.findOneAndUpdate(
      { userId },
      { $set: update, $setOnInsert: { userId } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
  }

  // Public portfolio: the display-related settings of an active user.
  // 'notifications' is private and never returned here.
  async getPublicByUsername(username) {
    const user = await User.findOne({
      username: String(username).toLowerCase().trim(),
      isActive: true
    }).select('_id');

    if (!user) return null;

    return Setting.findOne({ userId: user._id })
      .select('general seo appearance -_id')
      .lean();
  }
}

module.exports = new SettingRepository();
