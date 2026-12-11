const express = require('express');
const router = express.Router();

const authenticateToken = require('../middleware/auth');
const certificateController = require('../controllers/certificateController');

// All certificate endpoints belong to the logged-in user (req.user.userId)
router.use(authenticateToken);

const isSearchRequest = (req, res, next) => {
  const searchKeys = ['page', 'limit', 'sort', 'sort_field', 'fields'];
  const body = req.body || {};

  if (searchKeys.some (key => key in body)) {
    return next (); // run the search handler below
  }
  return next ('route'); // skip to the next POST '/' (create)
};

router.post ('/', isSearchRequest, certificateController.search);
router.get('/', certificateController.getAll);
router.get('/:id', certificateController.getById);

router.post('/', certificateController.create);
router.put('/:id', certificateController.update);
router.delete('/:id', certificateController.remove);

module.exports = router;