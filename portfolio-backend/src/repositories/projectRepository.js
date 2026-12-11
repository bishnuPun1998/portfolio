const Project = require ('../models/Project');

// Every method is scoped by userId, so a user can only ever touch their own records.
class ProjectRepository {
  // Get all projects (filters already contain userId)
  async findAll (filters) {
    return Project.find (filters).sort ({displayOrder: 1, createdAt: -1});
  }

  // Search with filter + sort + pagination (filter already contains userId)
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

  // Get one project, only if it belongs to the user
  async findById (id, userId) {
    return Project.findOne ({_id: id, userId});
  }

  // Get one of the user's projects by slug
  async findBySlug (slug, userId) {
    return Project.findOne ({slug: String (slug).toLowerCase (), userId});
  }

  // Create project (data already contains userId)
  async create (data) {
    return Project.create (data);
  }

  // Update project, only if it belongs to the user
  async update (id, userId, data) {
    return Project.findOneAndUpdate (
      {_id: id, userId},
      {$set: data},
      {
        new: true,
        runValidators: true,
      }
    );
  }

  // Delete project, only if it belongs to the user
  async delete (id, userId) {
    return Project.findOneAndDelete ({_id: id, userId});
  }

  // Check duplicate slug among the user's other projects
  async findBySlugExceptId (slug, id, userId) {
    return Project.findOne ({
      slug: String (slug).toLowerCase (),
      userId,
      _id: {$ne: id},
    });
  }
}

module.exports = new ProjectRepository ();
