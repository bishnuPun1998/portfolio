const User = require ('../models/User');
const Profile = require('../models/Profile');

const findByEmail = email => {
  return User.findOne ({email}).select ('+password');
};

const existsByEmail = email => {
  return User.exists ({email});
};

const existsByUsername = username => {
  return User.exists ({username});
};

const create = (data, session) => {
  // Model.create with a session needs the array form
  return User.create ([data], {session}).then (([user]) => user);
};

const createProfile = (data, session) => {
  return Profile.create ([data], {session}).then (([profile]) => profile);
};

const updateLastLogin = userId => {
  return User.updateOne ({_id: userId}, {$set: {lastLoginAt: new Date ()}});
};

// const countAdmins = () => {
//   return User.countDocuments({ role: 'admin' });
// };

// const create = (data) => {
//   return User.create(data);
// };

module.exports = {
  findByEmail,
  existsByEmail,
  existsByUsername,
  create,
  createProfile,
  updateLastLogin,
};
