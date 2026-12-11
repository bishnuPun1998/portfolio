const skillService = require ('../services/skillService');

class SkillController {
  // GET all skills
  async getAll (req, res, next) {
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

      const skills = await skillService.getAllSkills (req.user.userId, filters);

      res.status (200).json ({
        success: true,
        count: skills.length,
        data: skills,
      });
    } catch (error) {
      next (error);
    }
  }

  // POST search skills (filter + sort + pagination)
  async search (req, res, next) {
    try {
      const {items, pagination} = await skillService.searchSkills (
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

  // GET skill by ID
  async getById (req, res, next) {
    try {
      const skill = await skillService.getSkillById (
        req.params.id,
        req.user.userId
      );

      res.status (200).json ({
        success: true,
        data: skill,
      });
    } catch (error) {
      next (error);
    }
  }

  // CREATE skill
  async create (req, res, next) {
    try {
      const skill = await skillService.createSkill (req.user.userId, req.body);

      res.status (201).json ({
        success: true,
        message: 'Skill created successfully',
        data: skill,
      });
    } catch (error) {
      next (error);
    }
  }

  // UPDATE skill
  async update (req, res, next) {
    try {
      const skill = await skillService.updateSkill (
        req.params.id,
        req.user.userId,
        req.body
      );

      res.status (200).json ({
        success: true,
        message: 'Skill updated successfully',
        data: skill,
      });
    } catch (error) {
      next (error);
    }
  }

  // DELETE skill
  async delete (req, res, next) {
    try {
      await skillService.deleteSkill (req.params.id, req.user.userId);

      res.status (200).json ({
        success: true,
        message: 'Skill deleted successfully',
      });
    } catch (error) {
      next (error);
    }
  }

  // GET skill categories
  async getCategories (req, res, next) {
    try {
      const categories = await skillService.getSkillCategories ();

      res.status (200).json ({
        success: true,
        data: categories,
      });
    } catch (error) {
      next (error);
    }
  }
}

module.exports = new SkillController ();
