const express = require('express');
const router = express.Router();

const settingController = require('../controllers/settingController');
const authenticateToken = require('../middleware/auth');

// All settings are private admin configuration.
router.use(authenticateToken);

router.get('/', settingController.getAll);
router.patch('/:section', settingController.updateSection);

module.exports = router;
