const express = require('express');
const router = express.Router();

const settingController = require('../controllers/settingController');
const authenticateToken = require('../middleware/auth');

// PUBLIC - display settings (name, SEO, theme) for a user's public portfolio page
router.get('/public/:username', settingController.getPublic);

// Everything below is the logged-in user's own settings (req.user.userId)
router.use(authenticateToken);

router.get('/', settingController.getAll);
router.patch('/:section', settingController.updateSection);

module.exports = router;
