const express = require ('express');
const router = express.Router ();

const projectController = require ('../controllers/projectController');

// search payloads always contain at least one of these keys
const isSearchRequest = (req, res, next) => {
  const searchKeys = ['page', 'limit', 'sort', 'sort_field', 'fields'];
  const body = req.body || {};

  if (searchKeys.some (key => key in body)) {
    return next (); // run the search handler below
  }
  return next ('route'); // skip to the next POST '/' (create)
};

router.post ('/', isSearchRequest, projectController.search);

// GET all projects with optional filters
router.get ('/', projectController.getAll);

// GET project by slug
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
