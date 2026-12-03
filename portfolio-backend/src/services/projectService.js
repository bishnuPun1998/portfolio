const projectRepository = require('../repositories/projectRepository');

class ProjectService {

    // Get all projects with optional filters
    async getAllProjects(filters = {}) {
        return await projectRepository.findAll(filters);
    }

    // Get single project
    async getProjectById(id) {
        const project = await projectRepository.findById(id);

        if (!project) {
            const error = new Error('Project not found');
            error.statusCode = 404;
            throw error;
        }

        return project;
    }

    // Get project by slug
    async getProjectBySlug(slug) {
        const project = await projectRepository.findBySlug(slug);

        if (!project) {
            const error = new Error('Project not found');
            error.statusCode = 404;
            throw error;
        }

        return project;
    }

    // Create project
    async createProject(data) {

        const existingProject =
            await projectRepository.findBySlug(data.slug);

        if (existingProject) {
            const error = new Error('Project slug already exists');
            error.statusCode = 409;
            throw error;
        }

        return await projectRepository.create(data);
    }

    // Update project
    async updateProject(id, data) {

        const project = await projectRepository.findById(id);

        if (!project) {
            const error = new Error('Project not found');
            error.statusCode = 404;
            throw error;
        }

        if (data.slug) {
            const existingProject =
                await projectRepository.findBySlugExceptId(
                    data.slug,
                    id
                );

            if (existingProject) {
                const error = new Error('Project slug already exists');
                error.statusCode = 409;
                throw error;
            }
        }

        return await projectRepository.update(id, data);
    }

    // Delete project
    async deleteProject(id) {

        const project = await projectRepository.delete(id);

        if (!project) {
            const error = new Error('Project not found');
            error.statusCode = 404;
            throw error;
        }

        return project;
    }

}

module.exports = new ProjectService();