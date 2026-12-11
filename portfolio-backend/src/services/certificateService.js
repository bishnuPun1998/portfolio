const certificateRepository = require ('../repositories/certificateRepository');

const FILTER_FIELDS = {
  title: 'string',
  issuer: 'string',
  credentialId: 'string',
  credentialUrl: 'string',
  issueDate: 'date',
  expiryDate: 'date',
  doesNotExpire: 'boolean',
  description: 'string',
  skills: 'array',
  certificateImage: 'string'
};

// Fields the frontend is allowed to sort
const SORT_FIELDS = [
  'title',
  'issuer',
  'issueDate',
  'expiryDate',
  'doesNotExpire',
  'displayOrder',
  'createdAt',
  'updatedAt'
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

// Turns one { field, operator, value } into a MongoDB condition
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
    // On array fields Mongo applies the regex to each element
    return {[field]: {$regex: pattern, $options: 'i'}};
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

  // date: match the whole day (UTC)
  const day = new Date (value);
  if (isNaN (day.getTime ())) {
    throw badRequest (`'${field}' value must be a valid date`);
  }
  const start = new Date (
    Date.UTC (day.getUTCFullYear (), day.getUTCMonth (), day.getUTCDate ())
  );
  const end = new Date (start.getTime () + 24 * 60 * 60 * 1000);
  return {[field]: {$gte: start, $lt: end}};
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
  const error = new Error ('Certificate not found');
  error.statusCode = 404;
  return error;
}

// The owner always comes from the token, never from the request body.
function cleanData (data = {}) {
  const {userId, _id, createdAt, updatedAt, __v, ...rest} = data;
  return rest;
}

class CertificateService {
  async searchCertificates (userId, payload = {}) {
    const page = toPositiveInt (payload.page, DEFAULT_PAGE);
    const limit = Math.min (
      toPositiveInt (payload.limit, DEFAULT_LIMIT),
      MAX_LIMIT
    );

    // Always restrict the search to the logged-in user's records
    const filter = {userId, ...buildFilter (payload.fields)};
    const sort = buildSort (payload.sort_field, payload.sort);

    const {items, total} = await certificateRepository.search ({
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

  async getAllCertificates (userId) {
    return certificateRepository.findAll (userId);
  }

  async getCertificateById (id, userId) {
    const certificate = await certificateRepository.findById (id, userId);
    if (!certificate) throw notFound ();
    return certificate;
  }

  async createCertificate (userId, data) {
    return certificateRepository.create ({...cleanData (data), userId});
  }

  // Load -> change -> save, so the pre('validate') hook runs on updates too
  // (doesNotExpire clears expiryDate, and expiryDate is checked against issueDate)
  async updateCertificate (id, userId, data) {
    const certificate = await certificateRepository.findById (id, userId);
    if (!certificate) throw notFound ();

    certificate.set (cleanData (data));
    return certificateRepository.save (certificate);
  }

  async deleteCertificate (id, userId) {
    const certificate = await certificateRepository.remove (id, userId);
    if (!certificate) throw notFound ();
    return certificate;
  }
}

module.exports = new CertificateService ();
