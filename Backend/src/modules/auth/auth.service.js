/**
 * Auth Service Module
 * Contains all business logic for authentication operations
 * Follows SOLID principles - Single Responsibility, Dependency Injection
 */

const Admin = require('../../models/admin');
const { hashPassword, verifyPassword } = require('../../utils/passwordUtil');
const { generateAccessToken } = require('../../utils/tokenUtil');
const { HTTP_STATUS, RESPONSE_MESSAGES } = require('../../config/constants');

/**
 * Register a new admin
 * Steps:
 * 1. Check if email already exists
 * 2. Check if username already exists
 * 3. Hash password using bcrypt
 * 4. Create admin in database
 * 5. Generate JWT token
 * 6. Return admin data (without password)
 * 
 * @param {Object} adminData - Registration data { fullName, username, email, password }
 * @returns {Promise<Object>} { admin, accessToken }
 * @throws {Error} If validation fails or database error occurs
 */
const registerAdmin = async (adminData) => {
  try {
    const { fullName, username, email, password } = adminData;

    // Check if email already exists
    const existingEmail = await Admin.findOne({ email: email.toLowerCase() });
    if (existingEmail) {
      const error = new Error(RESPONSE_MESSAGES.EMAIL_ALREADY_EXISTS);
      error.statusCode = HTTP_STATUS.CONFLICT;
      throw error;
    }

    // Check if username already exists
    const existingUsername = await Admin.findOne({ username: username.toLowerCase() });
    if (existingUsername) {
      const error = new Error(RESPONSE_MESSAGES.USERNAME_ALREADY_EXISTS);
      error.statusCode = HTTP_STATUS.CONFLICT;
      throw error;
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create new admin document
    const newAdmin = new Admin({
      fullName,
      username: username.toLowerCase(),
      email: email.toLowerCase(),
      password: hashedPassword,
      role: 'admin', // Default role for newly registered admins
      isActive: true,
    });

    // Save to database
    await newAdmin.save();

    // Prepare admin data for token (excluding password)
    const adminPayload = {
      id: newAdmin._id,
      email: newAdmin.email,
      username: newAdmin.username,
      role: newAdmin.role,
      fullName: newAdmin.fullName,
    };

    // Generate JWT token
    const accessToken = generateAccessToken(adminPayload);

    // Return admin data and token (without password)
    return {
      admin: {
        id: newAdmin._id,
        fullName: newAdmin.fullName,
        username: newAdmin.username,
        email: newAdmin.email,
        role: newAdmin.role,
        isActive: newAdmin.isActive,
      },
      accessToken,
    };
  } catch (error) {
    // Re-throw error with proper status code
    if (error.statusCode) {
      throw error;
    }

    // Handle mongoose validation errors
    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map(err => err.message);
      const err = new Error(RESPONSE_MESSAGES.VALIDATION_ERROR);
      err.statusCode = HTTP_STATUS.BAD_REQUEST;
      err.errors = validationErrors;
      throw err;
    }

    // Handle duplicate key errors (MongoDB)
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      const err = new Error(`${field} already exists`);
      err.statusCode = HTTP_STATUS.CONFLICT;
      throw err;
    }

    // Generic database error
    throw error;
  }
};

/**
 * Login admin with email or username
 * Steps:
 * 1. Find admin by email or username
 * 2. Verify password
 * 3. Update last login timestamp
 * 4. Generate JWT token
 * 5. Return admin data and token
 * 
 * @param {Object} loginData - { email OR username, password }
 * @returns {Promise<Object>} { admin, accessToken }
 * @throws {Error} If credentials invalid or admin not found
 */
const loginAdmin = async (loginData) => {
  try {
    const { email, username, password } = loginData;

    // Build query: find by email or username
    const query = {};
    if (email) {
      query.email = email.toLowerCase();
    } else if (username) {
      query.username = username.toLowerCase();
    }

    // Find admin - explicitly select password field (it's hidden by default)
    const admin = await Admin.findOne(query).select('+password');

    // Check if admin exists
    if (!admin) {
      const error = new Error(RESPONSE_MESSAGES.INVALID_CREDENTIALS);
      error.statusCode = HTTP_STATUS.UNAUTHORIZED;
      throw error;
    }

    // Check if admin is active
    if (!admin.isActive) {
      const error = new Error('Admin account is inactive');
      error.statusCode = HTTP_STATUS.FORBIDDEN;
      throw error;
    }

    // Verify password
    const isPasswordValid = await verifyPassword(password, admin.password);

    if (!isPasswordValid) {
      const error = new Error(RESPONSE_MESSAGES.INVALID_CREDENTIALS);
      error.statusCode = HTTP_STATUS.UNAUTHORIZED;
      throw error;
    }

    // Update last login timestamp
    admin.lastLogin = new Date();
    admin.failedLoginAttempts = 0; // Reset failed attempts on successful login
    await admin.save();

    // Prepare admin data for token
    const adminPayload = {
      id: admin._id,
      email: admin.email,
      username: admin.username,
      role: admin.role,
      fullName: admin.fullName,
    };

    // Generate JWT token
    const accessToken = generateAccessToken(adminPayload);

    // Return admin data and token (without password)
    return {
      admin: {
        id: admin._id,
        fullName: admin.fullName,
        username: admin.username,
        email: admin.email,
        role: admin.role,
        isActive: admin.isActive,
        lastLogin: admin.lastLogin,
      },
      accessToken,
    };
  } catch (error) {
    // Re-throw error with proper status code
    if (error.statusCode) {
      throw error;
    }
    throw error;
  }
};

/**
 * Logout admin
 * In JWT-based authentication, logout is typically client-side (delete token)
 * This function can be used to:
 * - Invalidate token on server-side (requires token blacklist)
 * - Update last activity timestamp
 * 
 * For now, it just confirms logout success
 * 
 * @param {string} adminId - Admin ID from JWT payload
 * @returns {Promise<Object>} { success: true }
 */
const logoutAdmin = async (adminId) => {
  try {
    // Update admin document with logout timestamp
    const admin = await Admin.findByIdAndUpdate(
      adminId,
      { lastLogin: new Date() }, // Could track lastLogout if needed
      { new: true }
    );

    if (!admin) {
      const error = new Error(RESPONSE_MESSAGES.ADMIN_NOT_FOUND);
      error.statusCode = HTTP_STATUS.NOT_FOUND;
      throw error;
    }

    return { success: true };
  } catch (error) {
    throw error;
  }
};

/**
 * Get admin profile
 * Retrieves authenticated admin's profile information
 * 
 * @param {string} adminId - Admin ID from JWT payload
 * @returns {Promise<Object>} Admin profile data
 * @throws {Error} If admin not found
 */
const getAdminProfile = async (adminId) => {
  try {
    // Find admin by ID, exclude password
    const admin = await Admin.findById(adminId);

    if (!admin) {
      const error = new Error(RESPONSE_MESSAGES.ADMIN_NOT_FOUND);
      error.statusCode = HTTP_STATUS.NOT_FOUND;
      throw error;
    }

    return {
      id: admin._id,
      fullName: admin.fullName,
      username: admin.username,
      email: admin.email,
      phone: admin.phone,
      role: admin.role,
      isActive: admin.isActive,
      lastLogin: admin.lastLogin,
      createdAt: admin.createdAt,
      updatedAt: admin.updatedAt,
    };
  } catch (error) {
    throw error;
  }
};

module.exports = {
  registerAdmin,
  loginAdmin,
  logoutAdmin,
  getAdminProfile,
};
