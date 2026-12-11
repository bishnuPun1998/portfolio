const express = require ('express');
const router = express.Router ();

const authenticateToken = require ('../middleware/auth');
const projectController = require ('../controllers/projectController');

// All project endpoints belong to the logged-in user (req.user.userId)
router.use (authenticateToken);

// search payloads always contain at least one of these keys
const isSearchRequest = (req, res, next) => {
  const searchKeys = ['page', 'limit', 'sort', 'sort_field', 'fields'];
  const body = req.body || {};

  if (searchKeys.some (key => key in body)) {
    return next (); // run the search handler below
  }
  return next ('route'); // skip to the next POST '/' (create)
};

// SEARCH projects (filter, sort, pagination)
router.post ('/', isSearchRequest, projectController.search);

// GET all projects (?category=&status=&featured=&technology=)
router.get ('/', projectController.getAll);

// GET project by slug (must come before '/:id')
router.get ('/slug/:slug', projectController.getBySlug);

// GET project by ID
router.get ('/:id', projectController.getById);

// CREATE project
router.post ('/', projectController.create);

// UPDATE project
router.put ('/:id', projectController.update);

// DELETE project
router.delete ('/:id', projectController.delete);

module.exports = router;
