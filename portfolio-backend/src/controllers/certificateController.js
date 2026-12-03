const certificateService = require('../services/certificateService');

const getAll = async (req, res, next) => {
  try {
    const certificates = await certificateService.getAllCertificates();

    res.status(200).json({
      success: true,
      count: certificates.length,
      data: certificates
    });
  } catch (error) {
    next(error);
  }
};

const getById = async (req, res, next) => {
  try {
    const certificate = await certificateService.getCertificateById(
      req.params.id
    );

    res.status(200).json({
      success: true,
      data: certificate
    });
  } catch (error) {
    next(error);
  }
};

const create = async (req, res, next) => {
  try {
    const certificate = await certificateService.createCertificate(req.body);

    res.status(201).json({
      success: true,
      message: 'Certificate created successfully',
      data: certificate
    });
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const certificate = await certificateService.updateCertificate(
      req.params.id,
      req.body
    );

    res.status(200).json({
      success: true,
      message: 'Certificate updated successfully',
      data: certificate
    });
  } catch (error) {
    next(error);
  }
};

const remove = async (req, res, next) => {
  try {
    await certificateService.deleteCertificate(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Certificate deleted successfully'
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