const experienceService = require('../services/experienceService');

class ExperienceController {

    // GET all experiences
    async getAll(req, res, next) {
        try {
            const experiences =
                await experienceService.getAllExperiences(req.user.userId);

            res.status(200).json({
                success: true,
                count: experiences.length,
                data: experiences
            });

        } catch (error) {
            next(error);
        }
    }

        // POST search experiences (filter + sort + pagination)
    async search(req, res, next) {
        try {
            const { items, pagination } =
                await experienceService.searchExperiences(
                    req.user.userId,
                    req.body
                );

            res.status(200).json({
                success: true,
                data: items,
                pagination
            });

        } catch (error) {
            next(error);
        }
    }

    // GET experience by ID
    async getById(req, res, next) {
        try {
            const experience =
                await experienceService.getExperienceById(
                    req.params.id,
                    req.user.userId
                );

            res.status(200).json({
                success: true,
                data: experience
            });

        } catch (error) {
            next(error);
        }
    }

    // POST create experience
    async create(req, res, next) {
        try {
            const experience =
                await experienceService.createExperience(
                    req.user.userId,
                    req.body
                );

            res.status(201).json({
                success: true,
                message: 'Experience created successfully',
                data: experience
            });

        } catch (error) {
            next(error);
        }
    }

    // PUT update experience
    async update(req, res, next) {
        try {
            const experience =
                await experienceService.updateExperience(
                    req.params.id,
                    req.user.userId,
                    req.body
                );

            res.status(200).json({
                success: true,
                message: 'Experience updated successfully',
                data: experience
            });

        } catch (error) {
            next(error);
        }
    }

    // DELETE experience
    async delete(req, res, next) {
        try {
            await experienceService.deleteExperience(
                req.params.id,
                req.user.userId
            );

            res.status(200).json({
                success: true,
                message: 'Experience deleted successfully'
            });

        } catch (error) {
            next(error);
        }
    }

}

module.exports = new ExperienceController();