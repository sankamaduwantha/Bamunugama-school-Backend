
// HTTP Status Codes
const HTTP_STATUS = {
  // Success
  OK: 200,
  CREATED: 201,
  ACCEPTED: 202,

  // Client Errors
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,

  // Server Errors
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
};

// Response Messages
const RESPONSE_MESSAGES = {
  // Authentication
  AUTH_REGISTER_SUCCESS: 'Admin registered successfully',
  AUTH_LOGIN_SUCCESS: 'Admin logged in successfully',
  AUTH_LOGOUT_SUCCESS: 'Admin logged out successfully',
  AUTH_PROFILE_FETCHED: 'Admin profile fetched successfully',

  // Errors
  INVALID_CREDENTIALS: 'Invalid email/username or password',
  EMAIL_ALREADY_EXISTS: 'Email already registered',
  USERNAME_ALREADY_EXISTS: 'Username already taken',
  ADMIN_NOT_FOUND: 'Admin not found',
  UNAUTHORIZED_ACCESS: 'Unauthorized access',
  INVALID_TOKEN: 'Invalid or expired token',
  TOKEN_MISSING: 'Authorization token is required',
  VALIDATION_ERROR: 'Validation error',
  INTERNAL_ERROR: 'Internal server error',

  // Success
  OPERATION_SUCCESS: 'Operation completed successfully',
};

// Admin Roles
const ADMIN_ROLES = {
  SUPER_ADMIN: 'super_admin',
  ADMIN: 'admin',
  STAFF: 'staff',
};

// Error Types
const ERROR_TYPES = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  AUTH_ERROR: 'AUTH_ERROR',
  NOT_FOUND_ERROR: 'NOT_FOUND_ERROR',
  CONFLICT_ERROR: 'CONFLICT_ERROR',
  SERVER_ERROR: 'SERVER_ERROR',
};

module.exports = {
  HTTP_STATUS,
  RESPONSE_MESSAGES,
  ADMIN_ROLES,
  ERROR_TYPES,
};
