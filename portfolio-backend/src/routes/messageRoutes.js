const express = require ('express');
const router = express.Router ();

const messageController = require ('../controllers/messageController');
const {validateMessage} = require ('../middleware/messageValidator');

// Import your existing JWT authentication middleware here
// Example: const { protect } = require('../middleware/authMiddleware');

// PUBLIC ROUTE
router.post ('/', validateMessage, messageController.create);

// ADMIN ROUTES
// Add your existing protect middleware before each admin controller.

// GET message statistics
router.get (
  '/stats',
  /* protect, */
  messageController.getStats
);

// GET all messages
router.get (
  '/',
  /* protect, */
  messageController.getAll
);

// GET single message
router.get (
  '/:id',
  /* protect, */
  messageController.getById
);

// Mark as read
router.patch (
  '/:id/read',
  /* protect, */
  messageController.markAsRead
);

// Archive message
router.patch (
  '/:id/archive',
  /* protect, */
  messageController.archive
);

// Delete message
router.delete (
  '/:id',
  /* protect, */
  messageController.delete
);

module.exports = router;
