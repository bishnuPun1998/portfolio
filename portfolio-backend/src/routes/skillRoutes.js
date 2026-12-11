const express = require('express');
const router = express.Router();

const authenticateToken = require('../middleware/auth');
const skillController = require('../controllers/skillController');

// All skill endpoints belong to the logged-in user (req.user.userId)
router.use(authenticateToken);

// search payloads always contain at least one of these keys
const isSearchRequest = (req, res, next) => {
  const searchKeys = ['page', 'limit', 'sort', 'sort_field', 'fields'];
  const body = req.body || {};

  if (searchKeys.some (key => key in body)) {
    return next (); // run the search handler below
  }
  return next ('route'); // skip to the next POST '/' (create)
};

router.post ('/', isSearchRequest, skillController.search);

// Keep specific routes before /:id
router.get('/categories', skillController.getCategories);

router.get('/', skillController.getAll);
router.get('/:id', skillController.getById);

router.post('/', skillController.create);
router.put('/:id', skillController.update);
router.delete('/:id', skillController.delete);

module.exports = router;