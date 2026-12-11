const projectService = require ('../services/projectService');

class ProjectController {
  // GET all projects
  async getAll (req, res, next) {
    try {
      const filters = {};

      if (req.query.category) {
        filters.category = req.query.category;
      }

      if (req.query.status) {
        filters.status = req.query.status;
      }

      if (req.query.featured !== undefined) {
        filters.isFeatured = req.query.featured === 'true';
      }

      if (req.query.technology) {
        filters.technologies = {
          $in: [req.query.technology],
        };
      }

      const projects = await projectService.getAllProjects (
        req.user.userId,
        filters
      );

      res.status (200).json ({
        success: true,
        count: projects.length,
        data: projects,
      });
    } catch (error) {
      next (error);
    }
  }

  // POST search projects (filter + sort + pagination)
  async search (req, res, next) {
    try {
      const {items, pagination} = await projectService.searchProjects (
        req.user.userId,
        req.body
      );

      res.status (200).json ({
        success: true,
        data: items,
        pagination,
      });
    } catch (error) {
      next (error);
    }
  }

  // GET project by ID
  async getById (req, res, next) {
    try {
      const project = await projectService.getProjectById (
        req.params.id,
        req.user.userId
      );

      res.status (200).json ({
        success: true,
        data: project,
      });
    } catch (error) {
      next (error);
    }
  }

  // GET project by slug
  async getBySlug (req, res, next) {
    try {
      const project = await projectService.getProjectBySlug (
        req.params.slug,
        req.user.userId
      );

      res.status (200).json ({
        success: true,
        data: project,
      });
    } catch (error) {
      next (error);
    }
  }

  // CREATE project
  async create (req, res, next) {
    try {
      const project = await projectService.createProject (
        req.user.userId,
        req.body
      );

      res.status (201).json ({
        success: true,
        message: 'Project created successfully',
        data: project,
      });
    } catch (error) {
      next (error);
    }
  }

  // UPDATE project
  async update (req, res, next) {
    try {
      const project = await projectService.updateProject (
        req.params.id,
        req.user.userId,
        req.body
      );

      res.status (200).json ({
        success: true,
        message: 'Project updated successfully',
        data: project,
      });
    } catch (error) {
      next (error);
    }
  }

  // DELETE project
  async delete (req, res, next) {
    try {
      await projectService.deleteProject (req.params.id, req.user.userId);

      res.status (200).json ({
        success: true,
        message: 'Project deleted successfully',
      });
    } catch (error) {
      next (error);
    }
  }
}

module.exports = new ProjectController ();
