const projectRepository = require ('../repositories/projectRepository');

// field name -> value type (whitelist of what the frontend may filter on)
// Fields the frontend is allowed to filter
const FILTER_FIELDS = {
  title: 'string',
  slug: 'string',
  description: 'string',
  fullDescription: 'string',
  category: 'string',
  technologies: 'array',
  features: 'array',
  liveUrl: 'string',
  githubUrl: 'string',
  thumbnail: 'string',
  status: 'string',
  isFeatured: 'boolean',
  startDate: 'date',
  completionDate: 'date',
};

// Fields the frontend is allowed to sort
const SORT_FIELDS = [
  'title',
  'category',
  'status',
  'displayOrder',
  'startDate',
  'completionDate',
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

// Turns one { field, operator, value } into a MongoDB condition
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

  if (type === 'string' || type === 'array') {
    const text = escapeRegex(String(value).trim());
    const pattern = operator === 'contains' ? text : `^${text}$`;

    return {
      [field]: {
        $regex: pattern,
        $options: 'i'
      }
    };
  }

  if (operator !== 'matches') {
    throw badRequest(`'${field}' only supports the 'matches' operator`);
  }

  if (type === 'boolean') {
    const v = String(value).toLowerCase();

    if (v !== 'true' && v !== 'false') {
      throw badRequest(`'${field}' value must be true or false`);
    }

    return { [field]: v === 'true' };
  }

  if (type === 'date') {
    // Allow filtering for certificates with no expiry date
    if (String(value).toLowerCase() === 'null') {
      return { [field]: null };
    }

    const day = new Date(value);

    if (isNaN(day.getTime())) {
      throw badRequest(`'${field}' value must be a valid date or null`);
    }

    const start = new Date(
      Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate())
    );

    const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);

    return {
      [field]: {
        $gte: start,
        $lt: end
      }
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

class ProjectService {
  async searchProjects (payload = {}) {
    const page = toPositiveInt (payload.page, DEFAULT_PAGE);
    const limit = Math.min (
      toPositiveInt (payload.limit, DEFAULT_LIMIT),
      MAX_LIMIT
    );

    const filter = buildFilter (payload.fields);
    const sort = buildSort (payload.sort_field, payload.sort);

    const {items, total} = await projectRepository.search ({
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

  // Get all projects with optional filters
  async getAllProjects (filters = {}) {
    return await projectRepository.findAll (filters);
  }
  // Get single project
  async getProjectById (id) {
    const project = await projectRepository.findById (id);

    if (!project) {
      const error = new Error ('Project not found');
      error.statusCode = 404;
      throw error;
    }

    return project;
  }

  // Get project by slug
  async getProjectBySlug (slug) {
    const project = await projectRepository.findBySlug (slug);

    if (!project) {
      const error = new Error ('Project not found');
      error.statusCode = 404;
      throw error;
    }

    return project;
  }

  // Create project
  async createProject (data) {
    const existingProject = await projectRepository.findBySlug (data.slug);

    if (existingProject) {
      const error = new Error ('Project slug already exists');
      error.statusCode = 409;
      throw error;
    }

    return await projectRepository.create (data);
  }

  // Update project
  async updateProject (id, data) {
    const project = await projectRepository.findById (id);

    if (!project) {
      const error = new Error ('Project not found');
      error.statusCode = 404;
      throw error;
    }

    if (data.slug) {
      const existingProject = await projectRepository.findBySlugExceptId (
        data.slug,
        id
      );

      if (existingProject) {
        const error = new Error ('Project slug already exists');
        error.statusCode = 409;
        throw error;
      }
    }

    return await projectRepository.update (id, data);
  }

  // Delete project
  async deleteProject (id) {
    const project = await projectRepository.delete (id);

    if (!project) {
      const error = new Error ('Project not found');
      error.statusCode = 404;
      throw error;
    }

    return project;
  }
}

module.exports = new ProjectService ();
