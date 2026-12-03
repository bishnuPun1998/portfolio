const express = require('express');
const router = express.Router();

const projectController =
    require('../controllers/projectController');

    
// GET all projects with optional filters
router.get('/', projectController.getAll);

// GET project by slug
router.get('/slug/:slug', projectController.getBySlug);

// GET project by ID
router.get('/:id', projectController.getById);

// CREATE project
router.post('/', projectController.create);

// UPDATE project
router.put('/:id', projectController.update);

// DELETE project
router.delete('/:id', projectController.delete);

module.exports = router;