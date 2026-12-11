const express = require('express');
const rateLimit = require('express-rate-limit'); // npm i express-rate-limit
const router = express.Router();

const authController = require('../controllers/authController');

// Slow down brute-force and sign-up spam
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many attempts. Try again in 15 minutes.' }
});

router.post('/register', authLimiter, authController.register);
router.post('/login', authLimiter, authController.login);
router.get('/username-available', authController.usernameAvailable);

module.exports = router;