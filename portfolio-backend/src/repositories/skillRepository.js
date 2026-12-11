const Skill = require('../models/Skill');

// Every method is scoped by userId, so a user can only ever touch their own records.
class SkillRepository {
  // Get all skills (filters already contain userId)
  async findAll(filters) {
    return Skill.find(filters).sort({
      displayOrder: 1,
      name: 1
    });
  }

  // Search with filter + sort + pagination (filter already contains userId)
  async search({ filter, sort = {}, skip = 0, limit = 10 }) {
    const [items, total] = await Promise.all([
      Skill.find(filter)
        .collation({ locale: 'en', strength: 2 }) // Case-insensitive sorting
        .sort(sort)
        .skip(skip)
        .limit(limit),

      Skill.countDocuments(filter)
    ]);

    return { items, total };
  }

  // Get one skill, only if it belongs to the user
  async findById(id, userId) {
    return Skill.findOne({ _id: id, userId });
  }

  // Create skill (data already contains userId)
  async create(data) {
    return Skill.create(data);
  }

  // Update skill, only if it belongs to the user
  async update(id, userId, data) {
    return Skill.findOneAndUpdate(
      { _id: id, userId },
      { $set: data },
      {
        new: true,
        runValidators: true
      }
    );
  }

  // Delete skill, only if it belongs to the user
  async delete(id, userId) {
    return Skill.findOneAndDelete({ _id: id, userId });
  }

  // Get the user's unique skill categories
  async findCategories(userId) {
    return Skill.distinct('category', { userId });
  }
}

module.exports = new SkillRepository();
