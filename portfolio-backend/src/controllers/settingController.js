const settingService = require('../services/settingService');

class SettingController {
  async getAll(req, res, next) {
    try {
      const settings = await settingService.getAll(req.user.userId);
      res.status(200).json({
        success: true,
        message: 'Settings retrieved successfully',
        data: settings
      });
    } catch (error) {
      next(error);
    }
  }

  async getPublic(req, res, next) {
    try {
      const settings = await settingService.getPublic(req.params.username);
      res.status(200).json({
        success: true,
        message: 'Settings retrieved successfully',
        data: settings
      });
    } catch (error) {
      next(error);
    }
  }

  async updateSection(req, res, next) {
    try {
      const data = await settingService.updateSection(
        req.user.userId,
        req.params.section,
        req.body
      );
      res.status(200).json({
        success: true,
        message: `${req.params.section} settings updated successfully`,
        data
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new SettingController();
