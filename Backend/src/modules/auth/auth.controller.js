/**
 * Auth Controller Module
 * Handles HTTP requests and responses for authentication endpoints
 * Follows SOLID principles - Single Responsibility, Dependency Inversion
 */

const {
  registerAdmin,
  loginAdmin,
  logoutAdmin,
  getAdminProfile,
} = require('./auth.service');

const {
  validateRegistration,
  validateLogin,
  sanitizeRegistrationData,
  sanitizeLoginData,
} = require('./auth.validation');

const { formatSuccess, formatError } = require('../../utils/responseFormatter');
const { HTTP_STATUS, RESPONSE_MESSAGES } = require('../../config/constants');

/**
 * POST /api/admin/auth/register
 * Register a new admin account
 * 
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {void}
 */
const register = async (req, res) => {
  try {
    // Extract and validate request body
    const rawData = req.body;

    // Validate registration data
    const validation = validateRegistration(rawData);
    if (!validation.isValid) {
      const errorResponse = formatError({
        message: RESPONSE_MESSAGES.VALIDATION_ERROR,
        errors: validation.errors,
        statusCode: HTTP_STATUS.BAD_REQUEST,
      });
      return res.status(HTTP_STATUS.BAD_REQUEST).json(errorResponse);
    }

    // Sanitize input data
    const sanitizedData = sanitizeRegistrationData(rawData);

    // Call service to register admin
    const result = await registerAdmin(sanitizedData);

    // Send success response
    const successResponse = formatSuccess({
      message: RESPONSE_MESSAGES.AUTH_REGISTER_SUCCESS,
      data: result,
      statusCode: HTTP_STATUS.CREATED,
    });

    return res.status(HTTP_STATUS.CREATED).json(successResponse);
  } catch (error) {
    // Determine error status code
    const statusCode = error.statusCode || HTTP_STATUS.INTERNAL_SERVER_ERROR;
    const message = error.message || RESPONSE_MESSAGES.INTERNAL_ERROR;

    // Format error response
    const errorResponse = formatError({
      message,
      errors: error.errors || [error.message],
      statusCode,
    });

    return res.status(statusCode).json(errorResponse);
  }
};

/**
 * POST /api/admin/auth/login
 * Login admin with email or username
 * 
 * Request body:
 * {
 *   "email": "admin@example.com" OR "username": "admin123",
 *   "password": "password123"
 * }
 * 
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {void}
 */
const login = async (req, res) => {
  try {
    // Extract and validate request body
    const rawData = req.body;

    // Validate login data
    const validation = validateLogin(rawData);
    if (!validation.isValid) {
      const errorResponse = formatError({
        message: RESPONSE_MESSAGES.VALIDATION_ERROR,
        errors: validation.errors,
        statusCode: HTTP_STATUS.BAD_REQUEST,
      });
      return res.status(HTTP_STATUS.BAD_REQUEST).json(errorResponse);
    }

    // Sanitize input data
    const sanitizedData = sanitizeLoginData(rawData);

    // Call service to login admin
    const result = await loginAdmin(sanitizedData);

    // Send success response
    const successResponse = formatSuccess({
      message: RESPONSE_MESSAGES.AUTH_LOGIN_SUCCESS,
      data: result,
      statusCode: HTTP_STATUS.OK,
    });

    return res.status(HTTP_STATUS.OK).json(successResponse);
  } catch (error) {
    // Determine error status code
    const statusCode = error.statusCode || HTTP_STATUS.INTERNAL_SERVER_ERROR;
    const message = error.message || RESPONSE_MESSAGES.INVALID_CREDENTIALS;

    // Format error response
    const errorResponse = formatError({
      message,
      errors: [error.message],
      statusCode,
    });

    return res.status(statusCode).json(errorResponse);
  }
};

/**
 * POST /api/admin/auth/logout
 * Logout authenticated admin
 * Requires: Authorization header with JWT token
 * 
 * @param {Object} req - Express request object (req.admin set by middleware)
 * @param {Object} res - Express response object
 * @returns {void}
 */
const logout = async (req, res) => {
  try {
    // Get admin ID from JWT payload (set by verifyAuthToken middleware)
    const adminId = req.admin.id;

    // Call service to logout admin
    await logoutAdmin(adminId);

    // Send success response
    const successResponse = formatSuccess({
      message: RESPONSE_MESSAGES.AUTH_LOGOUT_SUCCESS,
      data: { success: true },
      statusCode: HTTP_STATUS.OK,
    });

    return res.status(HTTP_STATUS.OK).json(successResponse);
  } catch (error) {
    // Determine error status code
    const statusCode = error.statusCode || HTTP_STATUS.INTERNAL_SERVER_ERROR;
    const message = error.message || RESPONSE_MESSAGES.INTERNAL_ERROR;

    // Format error response
    const errorResponse = formatError({
      message,
      errors: [error.message],
      statusCode,
    });

    return res.status(statusCode).json(errorResponse);
  }
};

/**
 * GET /api/admin/auth/profile
 * Get authenticated admin's profile
 * Requires: Authorization header with JWT token
 * 
 * @param {Object} req - Express request object (req.admin set by middleware)
 * @param {Object} res - Express response object
 * @returns {void}
 */
const getProfile = async (req, res) => {
  try {
    // Get admin ID from JWT payload (set by verifyAuthToken middleware)
    const adminId = req.admin.id;

    // Call service to get admin profile
    const adminProfile = await getAdminProfile(adminId);

    // Send success response
    const successResponse = formatSuccess({
      message: RESPONSE_MESSAGES.AUTH_PROFILE_FETCHED,
      data: adminProfile,
      statusCode: HTTP_STATUS.OK,
    });

    return res.status(HTTP_STATUS.OK).json(successResponse);
  } catch (error) {
    // Determine error status code
    const statusCode = error.statusCode || HTTP_STATUS.INTERNAL_SERVER_ERROR;
    const message = error.message || RESPONSE_MESSAGES.INTERNAL_ERROR;

    // Format error response
    const errorResponse = formatError({
      message,
      errors: [error.message],
      statusCode,
    });

    return res.status(statusCode).json(errorResponse);
  }
};

module.exports = {
  register,
  login,
  logout,
  getProfile,
};
