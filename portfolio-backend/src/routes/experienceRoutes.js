const express = require ('express');
const router = express.Router ();

const authenticateToken = require ('../middleware/auth');
const experienceController = require ('../controllers/experienceController');

// All experience endpoints belong to the logged-in user (req.user.userId)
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

// SEARCH experiences (filter, sort, pagination)
router.post ('/', isSearchRequest, experienceController.search);

// GET all experiences
router.get ('/', experienceController.getAll);

// GET experience by ID
router.get ('/:id', experienceController.getById);

// CREATE experience
router.post ('/', experienceController.create);

// UPDATE experience
router.put ('/:id', experienceController.update);

// DELETE experience
router.delete ('/:id', experienceController.delete);

module.exports = router;
