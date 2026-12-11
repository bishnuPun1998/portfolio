
const skillRepository = require('../repositories/skillRepository');

// Fields allowed for filtering
const FILTER_FIELDS = {
  name: 'string',
  category: 'string',
  proficiency: 'string',
  yearsOfExperience: 'number',
  description: 'string',
  icon: 'string',
  isFeatured: 'boolean',
};

// Fields allowed for sorting
const SORT_FIELDS = [
  'name',
  'category',
  'proficiency',
  'yearsOfExperience',
  'displayOrder',
  'createdAt',
  'updatedAt',
];

const OPERATORS = ['contains', 'matches'];

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 100;

function badRequest(message) {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
}

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function toPositiveInt(value, fallback) {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : fallback;
}

// Build MongoDB condition
function buildCondition({ field, operator, value }) {
  const type = FILTER_FIELDS[field];

  if (!type) {
    throw badRequest(`Cannot filter by '${field}'`);
  }

  if (!OPERATORS.includes(operator)) {
    throw badRequest(
      `Invalid operator '${operator}'. Use: ${OPERATORS.join(', ')}`
    );
  }

  // String filtering
  if (type === 'string') {
    const text = escapeRegex(String(value).trim());

    const pattern =
      operator === 'contains' ? text : `^${text}$`;

    return {
      [field]: {
        $regex: pattern,
        $options: 'i',
      },
    };
  }

  // Number, boolean support exact matching
  if (operator !== 'matches') {
    throw badRequest(
      `'${field}' only supports the 'matches' operator`
    );
  }

  if (type === 'number') {
    const number = Number(value);

    if (!Number.isFinite(number)) {
      throw badRequest(`'${field}' value must be a valid number`);
    }

    return { [field]: number };
  }

  if (type === 'boolean') {
    const v = String(value).toLowerCase();

    if (v !== 'true' && v !== 'false') {
      throw badRequest(`'${field}' value must be true or false`);
    }

    return { [field]: v === 'true' };
  }

  throw badRequest(`Unsupported field type for '${field}'`);
}

// Build filter
function buildFilter(fields) {
  if (fields === undefined || fields === null) {
    return {};
  }

  if (!Array.isArray(fields)) {
    throw badRequest("'fields' must be an array");
  }

  const conditions = fields
    .filter(
      f =>
        f &&
        f.value !== undefined &&
        f.value !== null &&
        String(f.value).trim() !== ''
    )
    .map(buildCondition);

  return conditions.length
    ? { $and: conditions }
    : {};
}

// Build sorting
function buildSort(sortField, sortDirection) {
  if (!sortField) {
    return {
      displayOrder: 1,
      _id: 1,
    };
  }

  if (!SORT_FIELDS.includes(sortField)) {
    throw badRequest(
      `Cannot sort by '${sortField}'. Use: ${SORT_FIELDS.join(', ')}`
    );
  }

  const dir = String(sortDirection || 'ASC').toUpperCase();

  if (dir !== 'ASC' && dir !== 'DESC') {
    throw badRequest("'sort' must be ASC or DESC");
  }

  return {
    [sortField]: dir === 'ASC' ? 1 : -1,
    _id: 1,
  };
}

function notFound () {
  const error = new Error ('Skill not found');
  error.statusCode = 404;
  return error;
}

// The owner always comes from the token, never from the request body.
function cleanData (data = {}) {
  const {userId, _id, createdAt, updatedAt, __v, ...rest} = data;
  return rest;
}

// Turn the unique-index error into a clear 409 instead of a 500
function handleDuplicate (error) {
  if (error && error.code === 11000) {
    const conflict = new Error (
      'You already have a skill with this name in this category'
    );
    conflict.statusCode = 409;
    return conflict;
  }
  return error;
}

class SkillService {
  // Search, filter, sort and paginate the user's skills
  async searchSkills (userId, payload = {}) {
    const page = toPositiveInt (payload.page, DEFAULT_PAGE);

    const limit = Math.min (
      toPositiveInt (payload.limit, DEFAULT_LIMIT),
      MAX_LIMIT
    );

    // Always restrict the search to the logged-in user's records
    const filter = {userId, ...buildFilter (payload.fields)};
    const sort = buildSort (payload.sort_field, payload.sort);

    const {items, total} = await skillRepository.search ({
      filter,
      sort,
      skip: (page - 1) * limit,
      limit,
    });

    const totalPages = Math.ceil (total / limit);

    return {
      items,
      pagination: {
        page,
        limit,
        totalItems: total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    };
  }

  // Get all of the user's skills with optional filters
  async getAllSkills (userId, filters = {}) {
    return skillRepository.findAll ({...filters, userId});
  }

  // Get skill by ID
  async getSkillById (id, userId) {
    const skill = await skillRepository.findById (id, userId);
    if (!skill) throw notFound ();
    return skill;
  }

  // Create skill
  async createSkill (userId, data) {
    try {
      return await skillRepository.create ({...cleanData (data), userId});
    } catch (error) {
      throw handleDuplicate (error);
    }
  }

  // Update skill
  async updateSkill (id, userId, data) {
    let skill;
    try {
      skill = await skillRepository.update (id, userId, cleanData (data));
    } catch (error) {
      throw handleDuplicate (error);
    }
    if (!skill) throw notFound ();
    return skill;
  }

  // Delete skill
  async deleteSkill (id, userId) {
    const skill = await skillRepository.delete (id, userId);
    if (!skill) throw notFound ();
    return skill;
  }

  // Get the user's skill categories
  async getSkillCategories (userId) {
    return skillRepository.findCategories (userId);
  }
}

module.exports = new SkillService ();
