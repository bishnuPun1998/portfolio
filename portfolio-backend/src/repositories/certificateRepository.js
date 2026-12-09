const Certificate = require ('../models/Certificate');

class CertificateRepository {
  async findAll () {
    return Certificate.find ().sort ({
      displayOrder: 1,
      issueDate: -1,
    });
  }

  // Search with filter + sort + pagination
  async search({filter, sort, skip, limit}) {
    const [items, total] = await Promise.all ([
      Certificate.find (filter)
        .collation ({locale: 'en', strength: 2}) // case-insensitive sorting
        .sort (sort)
        .skip (skip)
        .limit (limit),
      Certificate.countDocuments (filter),
    ]);

    return {items, total};
  }

  async findById (id) {
    return Certificate.findById (id);
  }

  async create (data) {
    return Certificate.create (data);
  }

  async update (id, data) {
    return Certificate.findByIdAndUpdate (id, data, {
      new: true,
      runValidators: true,
    });
  }

  async remove (id) {
    return Certificate.findByIdAndDelete (id);
  }
}

module.exports = new CertificateRepository ();
