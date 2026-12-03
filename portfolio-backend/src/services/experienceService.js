const experienceRepository = require('../repositories/experienceRepository');

class ExperienceService {

    async getAllExperiences() {
        return await experienceRepository.findAll();
    }

    async getExperienceById(id) {
        const experience = await experienceRepository.findById(id);

        if (!experience) {
            const error = new Error('Experience not found');
            error.statusCode = 404;
            throw error;
        }

        return experience;
    }

    async createExperience(data) {
        return await experienceRepository.create(data);
    }

    async updateExperience(id, data) {
        const experience = await experienceRepository.update(id, data);

        if (!experience) {
            const error = new Error('Experience not found');
            error.statusCode = 404;
            throw error;
        }

        return experience;
    }

    async deleteExperience(id) {
        const experience = await experienceRepository.delete(id);

        if (!experience) {
            const error = new Error('Experience not found');
            error.statusCode = 404;
            throw error;
        }

        return experience;
    }

}

module.exports = new ExperienceService();