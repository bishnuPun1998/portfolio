const certificateService = require ('../services/certificateService');

class CertificateController {
  async getAll (req, res, next) {
    try {
      const certificates = await certificateService.getAllCertificates (
        req.user.userId
      );
      res.status (200).json ({
        success: true,
        count: certificates.length,
        data: certificates,
      });
    } catch (error) {
      next (error);
    }
  }

  // POST search certificates (filter + sort + pagination)
  async search (req, res, next) {
    try {
      const {items, pagination} = await certificateService.searchCertificates (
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
      const certificate = await certificateService.getCertificateById (
        req.params.id,
        req.user.userId
      );

      res.status (200).json ({
        success: true,
        data: certificate,
      });
    } catch (error) {
      next (error);
    }
  }

  async create (req, res, next) {
    try {
      const certificate = await certificateService.createCertificate (
        req.user.userId,
        req.body
      );

      res.status (201).json ({
        success: true,
        message: 'Certificate created successfully',
        data: certificate,
      });
    } catch (error) {
      next (error);
    }
  }

  async update (req, res, next) {
    try {
      const certificate = await certificateService.updateCertificate (
        req.params.id,
        req.user.userId,
        req.body
      );

      res.status (200).json ({
        success: true,
        message: 'Certificate updated successfully',
        data: certificate,
      });
    } catch (error) {
      next (error);
    }
  }

  async remove (req, res, next) {
    try {
      await certificateService.deleteCertificate (
        req.params.id,
        req.user.userId
      );

      res.status (200).json ({
        success: true,
        message: 'Certificate deleted successfully',
      });
    } catch (error) {
      next (error);
    }
  }
}

module.exports = new CertificateController ();
