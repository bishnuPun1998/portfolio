
function validateMessage(req, res, next) {
  const { name, email, subject, message } = req.body;

  const errors = [];

  if (!name || typeof name !== 'string' || !name.trim()) {
    errors.push('Name is required');
  } else if (name.trim().length > 100) {
    errors.push('Name cannot exceed 100 characters');
  }

  if (!email || typeof email !== 'string') {
    errors.push('Email is required');
  } else if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
    email.trim().length > 150
  ) {
    errors.push('Please provide a valid email');
  }

  if (!subject || typeof subject !== 'string' || !subject.trim()) {
    errors.push('Subject is required');
  } else if (subject.trim().length > 200) {
    errors.push('Subject cannot exceed 200 characters');
  }

  if (!message || typeof message !== 'string' || !message.trim()) {
    errors.push('Message is required');
  } else if (message.trim().length > 5000) {
    errors.push('Message cannot exceed 5000 characters');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }

  next();
}

module.exports = {
  validateMessage,
};
