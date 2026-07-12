/**
 * Password Utility Functions
 * Handles password hashing and verification using bcrypt
 */

const bcrypt = require('bcrypt');

/**
 * Hash a plain text password
 * @param {string} plainPassword - Plain text password to hash
 * @returns {Promise<string>} Hashed password
 */
const hashPassword = async (plainPassword) => {
  try {
    const saltRounds = parseInt(process.env.BCRYPT_ROUNDS) || 10;
    const hashedPassword = await bcrypt.hash(plainPassword, saltRounds);
    return hashedPassword;
  } catch (error) {
    throw new Error(`Error hashing password: ${error.message}`);
  }
};

/**
 * Compare plain text password with hashed password
 * @param {string} plainPassword - Plain text password to verify
 * @param {string} hashedPassword - Hashed password from database
 * @returns {Promise<boolean>} True if passwords match, false otherwise
 */
const verifyPassword = async (plainPassword, hashedPassword) => {
  try {
    const isMatch = await bcrypt.compare(plainPassword, hashedPassword);
    return isMatch;
  } catch (error) {
    throw new Error(`Error verifying password: ${error.message}`);
  }
};

module.exports = {
  hashPassword,
  verifyPassword,
};
