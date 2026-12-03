const profileRepository = require('../repositories/profileRepository');

class ProfileService {

    async getProfile() {
        const profile = await profileRepository.getProfile();

        if (!profile) {
            throw new Error('Profile not found');
        }

        return profile;
    }

    async createProfile(data) {
        const existingProfile = await profileRepository.getProfile();

        if (existingProfile) {
            throw new Error('Profile already exists');
        }

        return await profileRepository.createProfile(data);
    }

    async updateProfile(data) {
        return await profileRepository.updateProfile(data);
    }

}

module.exports = new ProfileService();