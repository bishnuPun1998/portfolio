const Profile = require ('../models/Profile');

class ProfileRepository {
  async getProfile (userId) {
    return await Profile.findOne ({userId});
  }
  async createProfile (userId, data) {
    return await Profile.create ({...data, userId});
  }

  async updateProfile (userId, data) {
    delete data.userId; // never let the client move a profile to another user

    return await Profile.findOneAndUpdate (
      {userId},
      {$set: data},
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );
  }
}

module.exports = new ProfileRepository ();
