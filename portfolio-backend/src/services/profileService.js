const profileRepository = require('../repositories/profileRepository');

class ProfileService {

    async getProfile(userId) {
        const profile = await profileRepository.getProfile(userId);

        if (!profile) {
            const error = new Error('Profile not found');
            error.statusCode = 404;
            throw error;
        }

        return profile;
    }

    async createProfile(userId, data) {
        const existingProfile = await profileRepository.getProfile(userId);

        if (existingProfile) {
            const error = new Error('Profile already exists');
            error.statusCode = 409;
            throw error;
        }

        return await profileRepository.createProfile(userId, data);
    }

    async updateProfile(userId, data) {
        return await profileRepository.updateProfile(userId, data);
    }

}

module.exports = new ProfileService();