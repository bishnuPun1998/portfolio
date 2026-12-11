const Setting = require('../models/Setting');

class SettingRepository {
  async get() {
    let settings = await Setting.findOne();
    if (!settings) settings = await Setting.create({});
    return settings;
  }

  async updateSection(section, data) {
    const allowed = {
      general: ['websiteName', 'websiteTitle', 'description', 'contactEmail', 'contactPhone'],
      seo: ['metaTitle', 'metaDescription', 'keywords', 'faviconUrl'],
      appearance: ['theme'],
      notifications: ['newMessage', 'emailNotification']
    };

    const update = {};
    for (const key of allowed[section]) {
      if (Object.prototype.hasOwnProperty.call(data, key)) {
        update[`${section}.${key}`] = data[key];
      }
    }

    return Setting.findOneAndUpdate(
      {},
      { $set: update },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
  }
}

module.exports = new SettingRepository();
