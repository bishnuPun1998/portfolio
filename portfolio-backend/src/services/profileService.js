const profileRepository = require ('../repositories/profileRepository');

function httpError (message, statusCode) {
  const error = new Error (message);
  error.statusCode = statusCode;
  return error;
}

// The owner always comes from the token, never from the request body.
function cleanData (data = {}) {
  const {userId, _id, createdAt, updatedAt, __v, ...rest} = data;
  return rest;
}

class ProfileService {
  async getProfile (userId) {
    const profile = await profileRepository.getProfile (userId);
    if (!profile) throw httpError ('Profile not found', 404);
    return profile;
  }

  async createProfile (userId, data) {
    const existingProfile = await profileRepository.getProfile (userId);
    if (existingProfile) throw httpError ('Profile already exists', 409);

    return await profileRepository.createProfile (userId, cleanData (data));
  }

  async updateProfile (userId, data) {
    return await profileRepository.updateProfile (userId, cleanData (data));
  }

  async getPublicProfile (username) {
    const profile = await profileRepository.getPublicProfile (username);
    if (!profile) throw httpError ('Portfolio not found', 404);
    return profile;
  }
}

module.exports = new ProfileService ();
