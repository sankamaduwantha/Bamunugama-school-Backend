/**
 * Auth Middleware Module
 * Handles JWT token verification for protected routes
 * Follows SOLID principles - Single Responsibility
 */

const { verifyToken, extractTokenFromHeader } = require('../../utils/tokenUtil');
const { formatError } = require('../../utils/responseFormatter');
const { HTTP_STATUS, RESPONSE_MESSAGES } = require('../../config/constants');

/**
 * JWT Authentication Middleware
 * Verifies JWT token and attaches admin data to req.admin
 * Protects all /api/admin/* routes except login and register
 * 
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 * @returns {void}
 */
const verifyAuthToken = (req, res, next) => {
  try {
    // Extract token from Authorization header
    const authHeader = req.headers.authorization;
    const token = extractTokenFromHeader(authHeader);

    // Check if token exists
    if (!token) {
      const errorResponse = formatError({
        message: RESPONSE_MESSAGES.TOKEN_MISSING,
        errors: ['Authorization token is required in header: Authorization: Bearer <token>'],
        statusCode: HTTP_STATUS.UNAUTHORIZED,
      });
      return res.status(HTTP_STATUS.UNAUTHORIZED).json(errorResponse);
    }

    // Verify and decode token
    const decoded = verifyToken(token);

    // Attach decoded admin data to request object
    // decoded should contain { id, email, username, role, iat, exp }
    req.admin = decoded;

    // Proceed to next middleware/controller
    next();
  } catch (error) {
    // Handle token verification errors
    let statusCode = HTTP_STATUS.UNAUTHORIZED;
    let message = RESPONSE_MESSAGES.INVALID_TOKEN;

    if (error.message.includes('expired')) {
      message = 'Token has expired';
    } else if (error.message.includes('Invalid')) {
      message = RESPONSE_MESSAGES.INVALID_TOKEN;
    }

    const errorResponse = formatError({
      message,
      errors: [error.message],
      statusCode,
    });

    return res.status(statusCode).json(errorResponse);
  }
};

/**
 * Optional Authentication Middleware
 * Attempts to verify token but doesn't fail if missing
 * Useful for routes that support both authenticated and unauthenticated access
 * 
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 * @returns {void}
 */
const verifyAuthTokenOptional = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = extractTokenFromHeader(authHeader);

    // If token exists, verify it; otherwise just continue
    if (token) {
      const decoded = verifyToken(token);
      req.admin = decoded;
    }

    next();
  } catch (error) {
    // Log error but don't send response
    console.warn('Optional auth verification failed:', error.message);
    
    // Continue without authentication
    next();
  }
};

/**
 * Role-Based Access Control Middleware
 * Verifies that authenticated admin has required role
 * Must be used AFTER verifyAuthToken middleware
 * 
 * @param {Array<string>} allowedRoles - Array of allowed admin roles
 * @returns {Function} Express middleware function
 */
const authorize = (allowedRoles = []) => {
  return (req, res, next) => {
    // Check if admin is authenticated (should be set by verifyAuthToken)
    if (!req.admin) {
      const errorResponse = formatError({
        message: RESPONSE_MESSAGES.UNAUTHORIZED_ACCESS,
        errors: ['Authentication required'],
        statusCode: HTTP_STATUS.UNAUTHORIZED,
      });
      return res.status(HTTP_STATUS.UNAUTHORIZED).json(errorResponse);
    }

    // Check if admin role is in allowed roles
    if (allowedRoles.length > 0 && !allowedRoles.includes(req.admin.role)) {
      const errorResponse = formatError({
        message: RESPONSE_MESSAGES.UNAUTHORIZED_ACCESS,
        errors: [`Insufficient permissions. Required role(s): ${allowedRoles.join(', ')}`],
        statusCode: HTTP_STATUS.FORBIDDEN,
      });
      return res.status(HTTP_STATUS.FORBIDDEN).json(errorResponse);
    }

    // User is authorized
    next();
  };
};

module.exports = {
  verifyAuthToken,
  verifyAuthTokenOptional,
  authorize,
};
