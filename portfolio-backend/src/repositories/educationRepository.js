const Education = require('../models/Education');

const findAll = () => {
  return Education.find().sort({
    displayOrder: 1,
    startDate: -1
  });
};

const findById = (id) => {
  return Education.findById(id);
};

const create = (data) => {
  return Education.create(data);
};

const update = (id, data) => {
  return Education.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true
  });
};

const remove = (id) => {
  return Education.findByIdAndDelete(id);
};

module.exports = {
  findAll,
  findById,
  create,
  update,
  remove
};