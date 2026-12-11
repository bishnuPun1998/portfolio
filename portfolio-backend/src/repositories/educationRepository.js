const Education = require ('../models/Education');

// Every method takes userId, so a user can only ever touch their own records.
class EducationRepository {
  async findAll (userId) {
    return Education.find ({userId}).sort ({
      displayOrder: 1,
      startDate: -1,
    });
  }

  // Search with filter + sort + pagination (filter already contains userId)
  async search({filter, sort, skip, limit}) {
    const [items, total] = await Promise.all ([
      Education.find (filter)
        .collation ({locale: 'en', strength: 2}) // case-insensitive sorting
        .sort (sort)
        .skip (skip)
        .limit (limit),
      Education.countDocuments (filter),
    ]);

    return {items, total};
  }

  async findById (id, userId) {
    return Education.findOne ({_id: id, userId});
  }

  async create (data) {
    return Education.create (data);
  }

  async update (id, userId, data) {
    return Education.findOneAndUpdate ({_id: id, userId}, data, {
      new: true,
      runValidators: true,
    });
  }

  async remove (id, userId) {
    return Education.findOneAndDelete ({_id: id, userId});
  }
}

module.exports = new EducationRepository ();