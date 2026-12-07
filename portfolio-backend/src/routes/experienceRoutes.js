const express = require('express');
const router = express.Router();

const experienceController =
    require('../controllers/experienceController');

// GET all experiences
router.get('/', experienceController.getAll);

// SEARCH experiences (filter, sort, pagination)
router.post('/', experienceController.search);

// GET experience by ID
router.get('/:id', experienceController.getById);

// CREATE experience
router.post('/', experienceController.create);

// UPDATE experience
router.put('/:id', experienceController.update);

// DELETE experience
router.delete('/:id', experienceController.delete);

module.exports = router;