const Experience = require ('../models/Experience');

class ExperienceRepository {
  // Get all experiences
  async findAll () {
    return await Experience.find ().sort ({displayOrder: 1, startDate: -1});
  }

  // Search with filter + sort + pagination
  async search({filter, sort, skip, limit}) {
    const [items, total] = await Promise.all ([
      Experience.find (filter)
        .collation ({locale: 'en', strength: 2}) // case-insensitive sorting
        .sort (sort)
        .skip (skip)
        .limit (limit),
      Experience.countDocuments (filter),
    ]);

    return {items, total};
  }

  // Get experience by ID
  async findById (id) {
    return await Experience.findById (id);
  }

  // Create experience
  async create (data) {
    return await Experience.create (data);
  }

  // Update experience
  async update (id, data) {
    return await Experience.findByIdAndUpdate (
      id,
      {$set: data},
      {
        new: true,
        runValidators: true,
      }
    );
  }

  // Delete experience
  async delete (id) {
    return await Experience.findByIdAndDelete (id);
  }
}

module.exports = new ExperienceRepository ();
