const educationRepository = require('../repositories/educationRepository');

const getAllEducation = () => {
  return educationRepository.findAll();
};

const getEducationById = async (id) => {
  const education = await educationRepository.findById(id);

  if (!education) {
    const error = new Error('Education record not found');
    error.statusCode = 404;
    throw error;
  }

  return education;
};

const createEducation = (data) => {
  return educationRepository.create(data);
};

const updateEducation = async (id, data) => {
  const education = await educationRepository.update(id, data);

  if (!education) {
    const error = new Error('Education record not found');
    error.statusCode = 404;
    throw error;
  }

  return education;
};

const deleteEducation = async (id) => {
  const education = await educationRepository.remove(id);

  if (!education) {
    const error = new Error('Education record not found');
    error.statusCode = 404;
    throw error;
  }

  return education;
};

module.exports = {
  getAllEducation,
  getEducationById,
  createEducation,
  updateEducation,
  deleteEducation
};