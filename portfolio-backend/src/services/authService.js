const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const authRepository = require('../repositories/authRepository');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_REGEX = /^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])$/;
const RESERVED_USERNAMES = ['admin', 'api', 'login', 'register', 'portal', 'settings', 'u', 'www'];

// Error helper; `field` lets the frontend show the message under the right input.
const httpError = (statusCode, message, field) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  if (field) error.field = field;
  return error;
};

const signToken = (user) => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not configured');
  }

  return jwt.sign(
    { userId: user._id.toString(), role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
  );
};

const toPublicUser = (user) => ({
  id: user._id,
  name: user.name,
  username: user.username,
  email: user.email,
  role: user.role
});

// REGISTER (public sign-up — anyone can create an account)
const register = async ({ name, username, email, password } = {}) => {
  // Basic validation (never trust the frontend)
  name = typeof name === 'string' ? name.trim() : '';
  username = typeof username === 'string' ? username.trim().toLowerCase() : '';
  email = typeof email === 'string' ? email.trim().toLowerCase() : '';

  if (!name || name.length < 2 || name.length > 60) {
    throw httpError(400, 'Name must be 2 to 60 characters', 'name');
  }

  if (!USERNAME_REGEX.test(username)) {
    throw httpError(400, 'Use 3–30 lowercase letters, numbers or hyphens', 'username');
  }

  if (RESERVED_USERNAMES.includes(username)) {
    throw httpError(409, 'This username is not available', 'username');
  }

  if (!EMAIL_REGEX.test(email)) {
    throw httpError(400, 'Enter a valid email address', 'email');
  }

  if (typeof password !== 'string' || password.length < 8) {
    throw httpError(400, 'Password must be at least 8 characters', 'password');
  }

  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    throw httpError(400, 'Password must include at least one letter and one number', 'password');
  }

  // Friendly duplicate checks (the unique indexes are the real guarantee)
  if (await authRepository.existsByEmail(email)) {
    throw httpError(409, 'This email is already registered', 'email');
  }

  if (await authRepository.existsByUsername(username)) {
    throw httpError(409, 'This username is already taken', 'username');
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  // Create the user and an empty profile together.
  // Transactions need a replica set (Atlas is fine). For a standalone local
  // mongod, remove the session lines and create the two documents one after another.
  const session = await mongoose.startSession();
  let user;

  try {
    await session.withTransaction(async () => {
      user = await authRepository.create(
        { name, username, email, password: hashedPassword, role: 'user' },
        session
      );

      await authRepository.createProfile(
        { userId: user._id, name, email },
        session
      );
    });
  } catch (error) {
    // Two requests with the same email/username at the same moment
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern || {})[0];
      throw httpError(409, `This ${field || 'value'} is already registered`, field);
    }
    throw error;
  } finally {
    await session.endSession();
  }

  // Auto-login after sign-up
  return {
    token: signToken(user),
    user: toPublicUser(user)
  };
};

// USERNAME AVAILABILITY (optional, for live checking in the form)
const isUsernameAvailable = async (username = '') => {
  const value = String(username).trim().toLowerCase();

  if (!USERNAME_REGEX.test(value) || RESERVED_USERNAMES.includes(value)) {
    return false;
  }

  return !(await authRepository.existsByUsername(value));
};

// LOGIN
const login = async ({ email, password } = {}) => {
  if (!email || !password) {
    throw httpError(400, 'Email and password are required');
  }

  const user = await authRepository.findByEmail(String(email).trim().toLowerCase());

  if (!user || !user.isActive) {
    throw httpError(401, 'Invalid email or password');
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    throw httpError(401, 'Invalid email or password');
  }

  await authRepository.updateLastLogin(user._id);

  return {
    token: signToken(user),
    user: toPublicUser(user)
  };
};

module.exports = {
  register,
  login,
  isUsernameAvailable
};