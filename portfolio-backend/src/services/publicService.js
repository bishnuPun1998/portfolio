const publicRepository = require ('../repositories/publicRepository');

// Same rule as the username field on the User model
const USERNAME_PATTERN = /^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])$/;

class PublicService {
  async getPortfolio (username) {
    const clean = String (username || '').toLowerCase ().trim ();

    // Reject junk early, before touching the database
    if (!USERNAME_PATTERN.test (clean)) throw this.notFound ();

    const owner = await publicRepository.findOwner (clean);
    if (!owner) throw this.notFound ();

    const data = await publicRepository.getPortfolioData (owner._id);

    return {
      owner: {name: owner.name, username: owner.username},
      ...data,
    };
  }

  notFound () {
    const error = new Error ('Portfolio not found');
    error.statusCode = 404;
    return error;
  }
}

module.exports = new PublicService ();
