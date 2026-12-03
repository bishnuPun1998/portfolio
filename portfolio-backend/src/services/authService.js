const bcrypt = require('bcrypt');
const authRepository = require('../repositories/authRepository');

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

module.exports = {
  register
};