const express = require('express');
const router = express.Router();

const authenticateToken = require('../middleware/auth');
const profileController = require('../controllers/profileController');

// All profile endpoints belong to the logged-in user
router.use(authenticateToken);

router.get('/', profileController.getProfile);
router.post('/', profileController.createProfile);
router.put('/', profileController.updateProfile);

module.exports = router;