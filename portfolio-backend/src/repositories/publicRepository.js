const User = require ('../models/User');
const Profile = require ('../models/Profile');
const Setting = require ('../models/Setting');
const Education = require ('../models/Education');
const Experience = require ('../models/Experience');
const Project = require ('../models/Project');
const Skill = require ('../models/Skill');
const Certificate = require ('../models/Certificate');

// Never expose the internal owner id or the Mongoose version key publicly.
const HIDE = '-userId -__v';

class PublicRepository {
  // Only active users have a public portfolio
  async findOwner (username) {
    return User.findOne ({
      username: String (username).toLowerCase ().trim (),
      isActive: true,
    })
      .select ('_id name username')
      .lean ();
  }

  // Everything a visitor can see, loaded in parallel
  async getPortfolioData (userId) {
    const [
      profile,
      settings,
      education,
      experience,
      projects,
      skills,
      certificates,
    ] = await Promise.all ([
      Profile.findOne ({userId}).select (`${HIDE} -_id`).lean (),

      // 'notifications' settings are private and never returned
      Setting.findOne ({userId}).select ('general seo appearance -_id').lean (),

      Education.find ({userId})
        .select (HIDE)
        .sort ({displayOrder: 1, startDate: -1})
        .lean (),

      Experience.find ({userId})
        .select (HIDE)
        .sort ({displayOrder: 1, startDate: -1})
        .lean (),

      Project.find ({userId})
        .select (HIDE)
        .sort ({displayOrder: 1, createdAt: -1})
        .lean (),

      Skill.find ({userId}).select (HIDE).sort ({displayOrder: 1, name: 1}).lean (),

      Certificate.find ({userId})
        .select (HIDE)
        .sort ({displayOrder: 1, issueDate: -1})
        .lean (),
    ]);

    return {
      profile,
      settings,
      education,
      experience,
      projects,
      skills,
      certificates,
    };
  }
}

module.exports = new PublicRepository ();
