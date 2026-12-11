const educationService = require ('../services/educationService');

class EducationController {
  async getAll (req, res, next) {
    try {
      const education = await educationService.getAllEducation (req.user.userId);

      res.status (200).json ({
        success: true,
        count: education.length,
        data: education,
      });
    } catch (error) {
      next (error);
    }
  }

  async search (req, res, next) {
    try {
      const {items, pagination} = await educationService.searchEducations (
        req.user.userId,
        req.body
      );

      res.status (200).json ({
        success: true,
        data: items,
        pagination,
      });
    } catch (error) {
      next (error);
    }
  }

  async getById (req, res, next) {
    try {
      const education = await educationService.getEducationById (
        req.params.id,
        req.user.userId
      );

      res.status (200).json ({
        success: true,
        data: education,
      });
    } catch (error) {
      next (error);
    }
  }

  async create (req, res, next) {
    try {
      const education = await educationService.createEducation (
        req.user.userId,
        req.body
      );

      res.status (201).json ({
        success: true,
        message: 'Education added successfully',
        data: education,
      });
    } catch (error) {
      next (error);
    }
  }

  async update (req, res, next) {
    try {
      const education = await educationService.updateEducation (
        req.params.id,
        req.user.userId,
        req.body
      );

      res.status (200).json ({
        success: true,
        message: 'Education updated successfully',
        data: education,
      });
    } catch (error) {
      next (error);
    }
  }

  async remove (req, res, next) {
    try {
      await educationService.deleteEducation (req.params.id, req.user.userId);

      res.status (200).json ({
        success: true,
        message: 'Education deleted successfully',
      });
    } catch (error) {
      next (error);
    }
  }
}

module.exports = new EducationController ();