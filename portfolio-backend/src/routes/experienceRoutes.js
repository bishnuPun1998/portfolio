const express = require ('express');
const router = express.Router ();

const experienceController = require ('../controllers/experienceController');

// search payloads always contain at least one of these keys
const isSearchRequest = (req, res, next) => {
  const searchKeys = ['page', 'limit', 'sort', 'sort_field', 'fields'];
  const body = req.body || {};

  if (searchKeys.some (key => key in body)) {
    return next (); // run the search handler below
  }
  return next ('route'); // skip to the next POST '/' (create)
};

// SEARCH experiences (filter, sort, pagination)
router.post ('/', isSearchRequest, experienceController.search);

// CREATE experience
router.post ('/', experienceController.create);

// UPDATE experience
router.put ('/:id', experienceController.update);

// GET all experiences
router.get ('/', experienceController.getAll);

// SEARCH experiences (filter, sort, pagination)
router.post ('/', experienceController.search);

// GET experience by ID
router.get ('/:id', experienceController.getById);

// CREATE experience
router.post ('/', experienceController.create);

// UPDATE experience
router.put ('/:id', experienceController.update);

// DELETE experience
router.delete ('/:id', experienceController.delete);

module.exports = router;
