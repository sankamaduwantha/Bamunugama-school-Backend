

/**
 * Validate registration request payload
 * @param {Object} data - Request body data
 * @returns {Object} { isValid: boolean, errors: Array<string> }
 */
const validateRegistration = (data) => {
  const errors = [];

  // Validate fullName
  if (!data.fullName || typeof data.fullName !== 'string') {
    errors.push('Full name is required and must be a string');
  } else if (data.fullName.trim().length < 2) {
    errors.push('Full name must be at least 2 characters long');
  } else if (data.fullName.trim().length > 100) {
    errors.push('Full name must not exceed 100 characters');
  }

  // Validate username
  if (!data.username || typeof data.username !== 'string') {
    errors.push('Username is required and must be a string');
  } else {
    const username = data.username.trim().toLowerCase();
    
    if (username.length < 3) {
      errors.push('Username must be at least 3 characters long');
    } else if (username.length > 50) {
      errors.push('Username must not exceed 50 characters');
    } else if (!/^[a-zA-Z0-9_-]+$/.test(username)) {
      errors.push('Username can only contain letters, numbers, underscores, and hyphens');
    }
  }

  // Validate email
  if (!data.email || typeof data.email !== 'string') {
    errors.push('Email is required and must be a string');
  } else {
    const emailRegex = /^\S+@\S+\.\S+$/;
    if (!emailRegex.test(data.email)) {
      errors.push('Please provide a valid email address');
    }
  }

  // Validate password
  if (!data.password || typeof data.password !== 'string') {
    errors.push('Password is required and must be a string');
  } else if (data.password.length < 8) {
    errors.push('Password must be at least 8 characters long');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

/**
 * Validate login request payload
 * Accepts either email or username + password
 * @param {Object} data - Request body data
 * @returns {Object} { isValid: boolean, errors: Array<string> }
 */
const validateLogin = (data) => {
  const errors = [];

  // Validate credential (email or username)
  const hasEmail = data.email && typeof data.email === 'string';
  const hasUsername = data.username && typeof data.username === 'string';

  if (!hasEmail && !hasUsername) {
    errors.push('Either email or username is required');
  } else {
    // If email is provided, validate it
    if (hasEmail) {
      const emailRegex = /^\S+@\S+\.\S+$/;
      if (!emailRegex.test(data.email)) {
        errors.push('Please provide a valid email address');
      }
    }

    // If username is provided, validate it
    if (hasUsername) {
      const username = data.username.trim().toLowerCase();
      if (username.length < 3 || username.length > 50) {
        errors.push('Invalid username format');
      }
    }
  }

  // Validate password
  if (!data.password || typeof data.password !== 'string') {
    errors.push('Password is required');
  } else if (data.password.length === 0) {
    errors.push('Password cannot be empty');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

/**
 * Sanitize user input (trim and lowercase where appropriate)
 * @param {Object} data - Request body data
 * @returns {Object} Sanitized data
 */
const sanitizeRegistrationData = (data) => {
  return {
    fullName: data.fullName ? data.fullName.trim() : '',
    username: data.username ? data.username.trim().toLowerCase() : '',
    email: data.email ? data.email.trim().toLowerCase() : '',
    password: data.password || '',
  };
};

/**
 * Sanitize login data
 * @param {Object} data - Request body data
 * @returns {Object} Sanitized data
 */
const sanitizeLoginData = (data) => {
  return {
    email: data.email ? data.email.trim().toLowerCase() : undefined,
    username: data.username ? data.username.trim().toLowerCase() : undefined,
    password: data.password || '',
  };
};

module.exports = {
  validateRegistration,
  validateLogin,
  sanitizeRegistrationData,
  sanitizeLoginData,
};
