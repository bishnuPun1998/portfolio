const Certificate = require ('../models/Certificate');

// Every method is scoped by userId, so a user can only ever touch their own records.
class CertificateRepository {
  async findAll (userId) {
    return Certificate.find ({userId}).sort ({
      displayOrder: 1,
      issueDate: -1,
    });
  }

  // Search with filter + sort + pagination (filter already contains userId)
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

  // Get one certificate, only if it belongs to the user
  async findById (id, userId) {
    return Certificate.findOne ({_id: id, userId});
  }

  // Create certificate (data already contains userId)
  async create (data) {
    return Certificate.create (data);
  }

  // Save a loaded document (runs validators and pre('validate') hooks)
  async save (certificate) {
    return certificate.save ();
  }

  // Delete certificate, only if it belongs to the user
  async remove (id, userId) {
    return Certificate.findOneAndDelete ({_id: id, userId});
  }
}

module.exports = new CertificateRepository ();
