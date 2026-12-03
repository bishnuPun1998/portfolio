const express = require('express');
const router = express.Router();

const educationController = require('../controllers/educationController');

router.get('/', educationController.getAll);
router.get('/:id', educationController.getById);

router.post('/', educationController.create);
router.put('/:id', educationController.update);
router.delete('/:id', educationController.remove);

module.exports = router;