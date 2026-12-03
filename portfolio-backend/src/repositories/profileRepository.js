const Profile = require('../models/Profile');

class ProfileRepository {

    async getProfile() {
        return await Profile.findOne();
    }

    async createProfile(data) {
        return await Profile.create(data);
    }

    async updateProfile(data) {
        return await Profile.findOneAndUpdate(
            {},
            { $set: data },
            {
                new: true,
                upsert: true,
                runValidators: true,
                setDefaultsOnInsert: true
            }
        );
    }

}

module.exports = new ProfileRepository();