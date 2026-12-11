const Experience = require ('../models/Experience');

// Every method takes userId, so a user can only ever touch their own records.
class ExperienceRepository {
  // Get all of a user's experiences
  async findAll (userId) {
    return Experience.find ({userId}).sort ({displayOrder: 1, startDate: -1});
  }

  // Search with filter + sort + pagination (filter already contains userId)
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

  // Get one experience, only if it belongs to the user
  async findById (id, userId) {
    return Experience.findOne ({_id: id, userId});
  }

  // Create experience (data already contains userId)
  async create (data) {
    return Experience.create (data);
  }

  // Update experience, only if it belongs to the user
  async update (id, userId, data) {
    return Experience.findOneAndUpdate (
      {_id: id, userId},
      {$set: data},
      {
        new: true,
        runValidators: true,
      }
    );
  }

  // Delete experience, only if it belongs to the user
  async delete (id, userId) {
    return Experience.findOneAndDelete ({_id: id, userId});
  }
}

module.exports = new ExperienceRepository ();
