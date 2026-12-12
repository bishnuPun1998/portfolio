const express = require ('express');
const rateLimit = require ('express-rate-limit');
const router = express.Router ();

const publicController = require ('../controllers/publicController');

// Public and unauthenticated, so keep scraping and abuse in check
const publicLimiter = rateLimit ({
  windowMs: 60 * 1000, // 1 minute
  limit: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: {success: false, message: 'Too many requests. Please slow down.'},
});

router.use (publicLimiter);

// GET one user's whole public portfolio
router.get ('/:username', publicController.getPortfolio);

module.exports = router;
