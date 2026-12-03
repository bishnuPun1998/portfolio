const User = require('../models/User');

const findByEmail = (email) => {
  return User.findOne({ email });
};

const countAdmins = () => {
  return User.countDocuments({ role: 'admin' });
};

const create = (data) => {
  return User.create(data);
};

module.exports = {
  findByEmail,
  countAdmins,
  create
};