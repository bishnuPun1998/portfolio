const Certificate = require('../models/Certificate');

const findAll = () => {
  return Certificate.find().sort({
    displayOrder: 1,
    issueDate: -1
  });
};

const findById = (id) => {
  return Certificate.findById(id);
};

const create = (data) => {
  return Certificate.create(data);
};

const update = (id, data) => {
  return Certificate.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true
  });
};

const remove = (id) => {
  return Certificate.findByIdAndDelete(id);
};

module.exports = {
  findAll,
  findById,
  create,
  update,
  remove
};