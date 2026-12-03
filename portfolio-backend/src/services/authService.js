const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const authRepository = require('../repositories/authRepository');

//registration
const register = async ({ name, email, password, registrationKey }) => {
  // Check the temporary registration key.
  if (
    !process.env.ADMIN_REGISTRATION_KEY ||
    registrationKey !== process.env.ADMIN_REGISTRATION_KEY
  ) {
    const error = new Error('Invalid registration key');
    error.statusCode = 403;
    throw error;
  }

  // Validate required fields.
  if (!name || !email || !password) {
    const error = new Error('Name, email and password are required');
    error.statusCode = 400;
    throw error;
  }

  if (password.length < 8) {
    const error = new Error('Password must be at least 8 characters');
    error.statusCode = 400;
    throw error;
  }

  const normalizedEmail = email.trim().toLowerCase();

  // Check if email already exists.
  const existingUser = await authRepository.findByEmail(normalizedEmail);

  if (existingUser) {
    const error = new Error('Email is already registered');
    error.statusCode = 409;
    throw error;
  }

  // Allow only one admin account.
  const adminCount = await authRepository.countAdmins();

  if (adminCount > 0) {
    const error = new Error('Admin account already exists');
    error.statusCode = 403;
    throw error;
  }

  // Hash password before saving.
  const hashedPassword = await bcrypt.hash(password, 12);

  const user = await authRepository.create({
    name,
    email: normalizedEmail,
    password: hashedPassword,
    role: 'admin'
  });

  return user;
};


// LOGIN
const login = async ({ email, password }) => {
  if (!email || !password) {
    const error = new Error('Email and password are required');
    error.statusCode = 400;
    throw error;
  }

  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not configured');
  }

  // Find user by email
  const user = await authRepository.findByEmail(
    email.trim().toLowerCase()
  );

  if (!user || !user.isActive) {
    const error = new Error('Invalid email or password');
    error.statusCode = 401;
    throw error;
  }

  // Compare submitted password with hashed password
  const isPasswordValid = await bcrypt.compare(
    password,
    user.password
  );

  if (!isPasswordValid) {
    const error = new Error('Invalid email or password');
    error.statusCode = 401;
    throw error;
  }

  // Generate JWT token
  const token = jwt.sign(
    {
      userId: user._id.toString(),
      role: user.role
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '1d'
    }
  );

  return {
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    }
  };
};

module.exports = {
  register,
  login
};