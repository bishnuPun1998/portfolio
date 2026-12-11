const Skill = require ('../models/Skill');

class SkillRepository {
  // Get all skills
  async findAll (filters = {}) {
    return await Skill.find (filters).sort ({
      displayOrder: 1,
      name: 1,
    });
  }

  // Search with filter + sort + pagination
  async search({filter = {}, sort = {}, skip = 0, limit = 10}) {
    const [items, total] = await Promise.all ([
      Skill.find (filter)
        .collation ({locale: 'en', strength: 2}) // Case-insensitive sorting
        .sort (sort)
        .skip (skip)
        .limit (limit),

      Skill.countDocuments (filter),
    ]);

    return {items, total};
  }

  // Get skill by ID
  async findById (id, userId) {
    return await Skill.findOne ({_id: id, userId});
  }

  // Create skill
  async create (data) {
    return await Skill.create (data);
  }

  // Update skill
  async update (id, userId, data) {
    return await Skill.findOneAndUpdate (
      {_id: id, userId},
      {$set: data},
      {
        new: true,
        runValidators: true,
      }
    );
  }

  // Delete skill
  async delete (id, userId) {
    return await Skill.findOneAndDelete ({_id: id, userId});
  }

  // Get unique skill categories
  async findCategories () {
    return await Skill.distinct ('category');
  }
}

module.exports = new SkillRepository ();
