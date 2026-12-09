const Project = require ('../models/Project');

class ProjectRepository {
  // Get all projects
  async findAll (filters = {}) {
    return await Project.find (filters).sort ({displayOrder: 1, createdAt: -1});
  }

  // Search with filter + sort + pagination
  async search({filter, sort, skip, limit}) {
    const [items, total] = await Promise.all ([
      Project.find (filter)
        .collation ({locale: 'en', strength: 2}) // case-insensitive sorting
        .sort (sort)
        .skip (skip)
        .limit (limit),
      Project.countDocuments (filter),
    ]);

    return {items, total};
  }

  // Get project by ID
  async findById (id) {
    return await Project.findById (id);
  }

  // Get project by slug
  async findBySlug (slug) {
    return await Project.findOne ({slug});
  }

  // Create project
  async create (data) {
    return await Project.create (data);
  }

  // Update project
  async update (id, data) {
    return await Project.findByIdAndUpdate (
      id,
      {$set: data},
      {
        new: true,
        runValidators: true,
      }
    );
  }

  // Delete project
  async delete (id) {
    return await Project.findByIdAndDelete (id);
  }

  // Check duplicate slug
  async findBySlugExceptId (slug, id) {
    return await Project.findOne ({
      slug,
      _id: {$ne: id},
    });
  }
}

module.exports = new ProjectRepository ();
