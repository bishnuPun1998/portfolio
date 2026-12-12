const publicService = require ('../services/publicService');

class PublicController {
  // GET /api/public/:username
  async getPortfolio (req, res, next) {
    try {
      const data = await publicService.getPortfolio (req.params.username);

      // Public data: browsers and proxies may cache it briefly
      res.set ('Cache-Control', 'public, max-age=60');

      res.status (200).json ({
        success: true,
        message: 'Portfolio retrieved successfully',
        data,
      });
    } catch (error) {
      next (error);
    }
  }
}

module.exports = new PublicController ();
