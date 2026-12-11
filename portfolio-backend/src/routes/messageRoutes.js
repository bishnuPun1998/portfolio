const express = require ('express');
const router = express.Router ();

const authenticateToken = require ('../middleware/auth');
const messageController = require ('../controllers/messageController');
const {validateMessage} = require ('../middleware/messageValidator');

// PUBLIC ROUTE - a visitor sends a message to a portfolio owner
// Body: { username, name, email, subject, message }
router.post ('/', validateMessage, messageController.create);

// Everything below is the logged-in user's own inbox (req.user.userId)
router.use (authenticateToken);

// GET message statistics (must come before '/:id')
router.get ('/stats', messageController.getStats);

// GET all messages (?page=&limit=&status=&search=)
router.get ('/', messageController.getAll);

// GET single message
router.get ('/:id', messageController.getById);

// Mark as read
router.patch ('/:id/read', messageController.markAsRead);

// Archive message
router.patch ('/:id/archive', messageController.archive);

// Delete message (soft delete)
router.delete ('/:id', messageController.delete);

module.exports = router;
