const skillRepository = require('../repositories/skillRepository');

const getAllSkills = (filters) => {
  return skillRepository.findAll(filters);
};

const getSkillById = async (id) => {
  const skill = await skillRepository.findById(id);

  if (!skill) {
    throw new Error('Skill not found');
  }

  return skill;
};

const createSkill = (data) => {
  return skillRepository.create(data);
};

const updateSkill = async (id, data) => {
  const skill = await skillRepository.update(id, data);

  if (!skill) {
    throw new Error('Skill not found');
  }

  return skill;
};

const deleteSkill = async (id) => {
  const skill = await skillRepository.remove(id);

  if (!skill) {
    throw new Error('Skill not found');
  }

  return skill;
};

const getSkillCategories = () => {
  return skillRepository.findCategories();
};

module.exports = {
  getAllSkills,
  getSkillById,
  createSkill,
  updateSkill,
  deleteSkill,
  getSkillCategories
};