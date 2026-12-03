const educationService = require('../services/educationService');

const getAll = async (req, res, next) => {
  try {
    const education = await educationService.getAllEducation();

    res.status(200).json({
      success: true,
      count: education.length,
      data: education
    });
  } catch (error) {
    next(error);
  }
};

const getById = async (req, res, next) => {
  try {
    const education = await educationService.getEducationById(
      req.params.id
    );

    res.status(200).json({
      success: true,
      data: education
    });
  } catch (error) {
    next(error);
  }
};

const create = async (req, res, next) => {
  try {
    const education = await educationService.createEducation(req.body);

    res.status(201).json({
      success: true,
      message: 'Education added successfully',
      data: education
    });
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const education = await educationService.updateEducation(
      req.params.id,
      req.body
    );

    res.status(200).json({
      success: true,
      message: 'Education updated successfully',
      data: education
    });
  } catch (error) {
    next(error);
  }
};

const remove = async (req, res, next) => {
  try {
    await educationService.deleteEducation(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Education deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAll,
  getById,
  create,
  update,
  remove
};