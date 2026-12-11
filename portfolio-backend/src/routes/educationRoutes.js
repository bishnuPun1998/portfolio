const express = require('express');
const router = express.Router();

const authenticateToken = require('../middleware/auth');
const educationController = require('../controllers/educationController');

// All education endpoints belong to the logged-in user (req.user.userId)
router.use(authenticateToken);

const isSearchRequest = (req, res, next) => {
  const searchKeys = ['page', 'limit', 'sort', 'sort_field', 'fields'];
  const body = req.body || {};

  if (searchKeys.some (key => key in body)) {
    return next (); // run the search handler below
  }
  return next ('route'); // skip to the next POST '/' (create)
};

// SEARCH experiences (filter, sort, pagination)
router.post ('/', isSearchRequest, educationController.search);


router.get('/', educationController.getAll);
router.get('/:id', educationController.getById);

router.post('/', educationController.create);
router.put('/:id', educationController.update);
router.delete('/:id', educationController.remove);

module.exports = router;