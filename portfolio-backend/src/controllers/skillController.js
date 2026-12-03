const skillService = require('../services/skillService');

const getAll = async (req, res, next) => {
  try {
    const filters = {};

    if (req.query.category) {
      filters.category = req.query.category;
    }

    if (req.query.proficiency) {
      filters.proficiency = req.query.proficiency;
    }

    if (req.query.featured !== undefined) {
      filters.isFeatured = req.query.featured === 'true';
    }

    const skills = await skillService.getAllSkills(filters);

    res.status(200).json({
      success: true,
      count: skills.length,
      data: skills
    });
  } catch (error) {
    next(error);
  }
};

const getById = async (req, res, next) => {
  try {
    const skill = await skillService.getSkillById(req.params.id);

    res.status(200).json({
      success: true,
      data: skill
    });
  } catch (error) {
    next(error);
  }
};

const create = async (req, res, next) => {
  try {
    const skill = await skillService.createSkill(req.body);

    res.status(201).json({
      success: true,
      message: 'Skill created successfully',
      data: skill
    });
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const skill = await skillService.updateSkill(
      req.params.id,
      req.body
    );

    res.status(200).json({
      success: true,
      message: 'Skill updated successfully',
      data: skill
    });
  } catch (error) {
    next(error);
  }
};

const remove = async (req, res, next) => {
  try {
    await skillService.deleteSkill(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Skill deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

const getCategories = async (req, res, next) => {
  try {
    const categories = await skillService.getSkillCategories();

    res.status(200).json({
      success: true,
      data: categories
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
  remove,
  getCategories
};