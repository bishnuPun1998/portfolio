const educationRepository = require ('../repositories/educationRepository');

const FILTER_FIELDS = {
  institution: 'string',
  degree: 'string',
  fieldOfStudy: 'string',
  location: 'string',
  startDate: 'date',
  endDate: 'date',
  isCurrent: 'boolean',
  grade: 'string',
  description: 'string',
  achievements: 'array',
  institutionWebsite: 'string',
};

// Fields the frontend is allowed to sort
const SORT_FIELDS = [
  'institution',
  'degree',
  'fieldOfStudy',
  'location',
  'startDate',
  'endDate',
  'isCurrent',
  'grade',
  'displayOrder',
  'createdAt',
  'updatedAt',
];

const OPERATORS = ['contains', 'matches'];

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 100;

function badRequest (message) {
  const error = new Error (message);
  error.statusCode = 400;
  return error;
}

function escapeRegex (text) {
  return text.replace (/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function toPositiveInt (value, fallback) {
  const n = parseInt (value, 10);
  return Number.isInteger (n) && n > 0 ? n : fallback;
}

function buildCondition({field, operator, value}) {
  const type = FILTER_FIELDS[field];

  if (!type) {
    throw badRequest (`Cannot filter by '${field}'`);
  }

  if (!OPERATORS.includes (operator)) {
    throw badRequest (
      `Invalid operator '${operator}'. Use: ${OPERATORS.join (', ')}`
    );
  }

  if (type === 'string' || type === 'array') {
    const text = escapeRegex (String (value).trim ());
    const pattern = operator === 'contains' ? text : `^${text}$`;

    return {
      [field]: {
        $regex: pattern,
        $options: 'i',
      },
    };
  }

  if (operator !== 'matches') {
    throw badRequest (`'${field}' only supports the 'matches' operator`);
  }

  if (type === 'boolean') {
    const v = String (value).toLowerCase ();

    if (v !== 'true' && v !== 'false') {
      throw badRequest (`'${field}' value must be true or false`);
    }

    return {[field]: v === 'true'};
  }

  if (type === 'date') {
    if (String (value).toLowerCase () === 'null') {
      return {[field]: null};
    }

    const day = new Date (value);

    if (isNaN (day.getTime ())) {
      throw badRequest (`'${field}' value must be a valid date or null`);
    }

    const start = new Date (
      Date.UTC (day.getUTCFullYear (), day.getUTCMonth (), day.getUTCDate ())
    );

    const end = new Date (start.getTime () + 24 * 60 * 60 * 1000);

    return {
      [field]: {
        $gte: start,
        $lt: end,
      },
    };
  }
}

function buildFilter (fields) {
  if (fields === undefined || fields === null) return {};

  if (!Array.isArray (fields)) {
    throw badRequest ("'fields' must be an array");
  }

  const conditions = fields
    // blank values (e.g. empty search box) are ignored
    .filter (
      f =>
        f &&
        f.value !== undefined &&
        f.value !== null &&
        String (f.value).trim () !== ''
    )
    .map (buildCondition);

  return conditions.length ? {$and: conditions} : {};
}

function buildSort (sortField, sortDirection) {
  if (!sortField) {
    return {displayOrder: 1, startDate: -1, _id: 1};
  }

  if (!SORT_FIELDS.includes (sortField)) {
    throw badRequest (
      `Cannot sort by '${sortField}'. Use: ${SORT_FIELDS.join (', ')}`
    );
  }

  const dir = String (sortDirection || 'ASC').toUpperCase ();
  if (dir !== 'ASC' && dir !== 'DESC') {
    throw badRequest ("'sort' must be ASC or DESC");
  }

  // _id as tie-breaker keeps pages stable
  return {[sortField]: dir === 'ASC' ? 1 : -1, _id: 1};
}

function notFound () {
  const error = new Error ('Education record not found');
  error.statusCode = 404;
  return error;
}

// The owner always comes from the token, never from the request body.
function cleanData (data = {}) {
  const {userId, _id, createdAt, updatedAt, __v, ...rest} = data;

  // pre('validate') does not run on findOneAndUpdate, so handle it here too
  if (rest.isCurrent === true || rest.isCurrent === 'true') {
    rest.endDate = null;
  }

  return rest;
}

class EducationService {
  async searchEducations (userId, payload = {}) {
    const page = toPositiveInt (payload.page, DEFAULT_PAGE);
    const limit = Math.min (
      toPositiveInt (payload.limit, DEFAULT_LIMIT),
      MAX_LIMIT
    );

    // Always restrict the search to the logged-in user's records
    const filter = {userId, ...buildFilter (payload.fields)};
    const sort = buildSort (payload.sort_field, payload.sort);

    const {items, total} = await educationRepository.search ({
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

  async getAllEducation (userId) {
    return educationRepository.findAll (userId);
  }

  async getEducationById (id, userId) {
    const education = await educationRepository.findById (id, userId);
    if (!education) throw notFound ();
    return education;
  }

  async createEducation (userId, data) {
    return educationRepository.create ({...cleanData (data), userId});
  }

  async updateEducation (id, userId, data) {
    const education = await educationRepository.update (
      id,
      userId,
      cleanData (data)
    );
    if (!education) throw notFound ();
    return education;
  }

  async deleteEducation (id, userId) {
    const education = await educationRepository.remove (id, userId);
    if (!education) throw notFound ();
    return education;
  }
}

module.exports = new EducationService ();