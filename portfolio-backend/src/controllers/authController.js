const authService = require ('../services/authService');

// REGISTER
const register = async (req, res, next) => {
  try {
    const user = await authService.register (req.body);

    res.status (201).json ({
      success: true,
      message: 'Admin registered successfully',
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    next (error);
  }
};

// LOGIN
const login = async (req, res, next) => {
  try {
    const result = await authService.login (req.body);

    res.status (200).json ({
      success: true,
      message: 'Login successful',
      data: result,
    });
  } catch (error) {
    next (error);
  }
};

// GET /auth/username-available?username=jane-doe
const usernameAvailable = async (req, res, next) => {
  try {
    const available = await authService.isUsernameAvailable (
      req.query.username
    );

    res.status (200).json ({
      success: true,
      data: {available},
    });
  } catch (error) {
    next (error);
  }
};

module.exports = {
  register,
  login,
  usernameAvailable,
};
