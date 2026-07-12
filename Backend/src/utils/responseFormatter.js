/**
 * Response Formatter Utility
 * Provides consistent JSON response structure across the application
 */

const { HTTP_STATUS } = require('../config/constants');

/**
 * Format success response
 * @param {Object} options - Response options
 * @param {string} options.message - Success message
 * @param {Object|Array} options.data - Response data
 * @param {number} options.statusCode - HTTP status code
 * @returns {Object} Formatted response
 */
const formatSuccess = (options = {}) => {
  const {
    message = 'Operation successful',
    data = null,
    statusCode = HTTP_STATUS.OK,
  } = options;

  return {
    success: true,
    statusCode,
    message,
    data,
  };
};

/**
 * Format error response
 * @param {Object} options - Error options
 * @param {string} options.message - Error message
 * @param {Array<string>} options.errors - Array of specific errors
 * @param {number} options.statusCode - HTTP status code
 * @returns {Object} Formatted error response
 */
const formatError = (options = {}) => {
  const {
    message = 'An error occurred',
    errors = [],
    statusCode = HTTP_STATUS.INTERNAL_SERVER_ERROR,
  } = options;

  return {
    success: false,
    statusCode,
    message,
    errors: Array.isArray(errors) ? errors : [errors],
  };
};

module.exports = {
  formatSuccess,
  formatError,
};
