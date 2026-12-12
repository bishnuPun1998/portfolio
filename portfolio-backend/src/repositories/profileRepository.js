const Profile = require ('../models/Profile');
const User = require ('../models/User');

class ProfileRepository {
  async getProfile (userId) {
    return await Profile.findOne ({userId});
  }

  async createProfile (userId, data) {
    return await Profile.create ({...data, userId});
  }

  async updateProfile (userId, data) {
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

  // Public portfolio: find an active user by username, then their profile
  async getPublicProfile (username) {
    const user = await User.findOne ({
      username: String (username).toLowerCase ().trim (),
      isActive: true,
    }).select ('_id username');

    if (!user) return null;

    const profile = await Profile.findOne ({userId: user._id})
      .select ('-userId -__v')
      .lean ();

    return profile ? {...profile, username: user.username} : null;
  }
}

module.exports = new ProfileRepository ();
