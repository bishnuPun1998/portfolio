const express = require('express');
const router = express.Router();

const skillController = require('../controllers/skillController');

// Keep specific routes before /:id
router.get('/categories', skillController.getCategories);

router.get('/', skillController.getAll);
router.get('/:id', skillController.getById);

router.post('/', skillController.create);
router.put('/:id', skillController.update);
router.delete('/:id', skillController.remove);

module.exports = router;