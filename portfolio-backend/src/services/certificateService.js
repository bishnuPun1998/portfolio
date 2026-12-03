const certificateRepository = require('../repositories/certificateRepository');

const getAllCertificates = () => {
  return certificateRepository.findAll();
};

const getCertificateById = async (id) => {
  const certificate = await certificateRepository.findById(id);

  if (!certificate) {
    const error = new Error('Certificate not found');
    error.statusCode = 404;
    throw error;
  }

  return certificate;
};

const createCertificate = (data) => {
  return certificateRepository.create(data);
};

const updateCertificate = async (id, data) => {
  const certificate = await certificateRepository.update(id, data);

  if (!certificate) {
    const error = new Error('Certificate not found');
    error.statusCode = 404;
    throw error;
  }

  return certificate;
};

const deleteCertificate = async (id) => {
  const certificate = await certificateRepository.remove(id);

  if (!certificate) {
    const error = new Error('Certificate not found');
    error.statusCode = 404;
    throw error;
  }

  return certificate;
};

module.exports = {
  getAllCertificates,
  getCertificateById,
  createCertificate,
  updateCertificate,
  deleteCertificate
};