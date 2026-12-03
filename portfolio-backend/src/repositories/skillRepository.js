const Skill = require('../models/Skill');

const findAll = (filters = {}) => {
  return Skill.find(filters).sort({
    displayOrder: 1,
    name: 1
  });
};

const findById = (id) => {
  return Skill.findById(id);
};

const create = (data) => {
  return Skill.create(data);
};

const update = (id, data) => {
  return Skill.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true
  });
};

const remove = (id) => {
  return Skill.findByIdAndDelete(id);
};

const findCategories = () => {
  return Skill.distinct('category');
};

module.exports = {
  findAll,
  findById,
  create,
  update,
  remove,
  findCategories
};