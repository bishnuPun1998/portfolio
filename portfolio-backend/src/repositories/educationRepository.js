const Education = require ('../models/Education');

class EducationRepository {
  async findAll () {
    return Education.find ().sort ({
      displayOrder: 1,
      startDate: -1,
    });
  }

  // Search with filter + sort + pagination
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

  async findById (id) {
    return Education.findById (id);
  }

  async create (data) {
    return Education.create (data);
  }

  async update (id, data) {
    return Education.findByIdAndUpdate (id, data, {
      new: true,
      runValidators: true,
    });
  }

  async remove (id) {
    return Education.findByIdAndDelete (id);
  }
}

module.exports = new EducationRepository ();
