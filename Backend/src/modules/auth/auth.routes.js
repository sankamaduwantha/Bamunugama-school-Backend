/**
 * Auth Routes Module
 * Defines all authentication-related API endpoints
 * Base path: /api/admin/auth
 */

const express = require('express');
const router = express.Router();

const authController = require('./auth.controller');
const { verifyAuthToken } = require('./auth.middleware');

/**
 * POST /api/admin/auth/register
 * Register a new admin account
 * 
 * Public endpoint (no authentication required)
 * 
 * Request body:
 * {
 *   "fullName": "string (2-100 chars)",
 *   "username": "string (3-50 chars, alphanumeric + _ -)",
 *   "email": "string (valid email)",
 *   "password": "string (min 8 chars)"
 * }
 * 
 * Response 201 Created:
 * {
 *   "success": true,
 *   "message": "Admin registered successfully",
 *   "data": {
 *     "admin": { id, fullName, username, email, role, isActive },
 *     "accessToken": "JWT token"
 *   }
 * }
 * 
 * Response 400 Bad Request: Validation errors
 * Response 409 Conflict: Email or username already exists
 */
router.post('/register', authController.register);

/**
 * POST /api/admin/auth/login
 * Login admin with email or username
 * 
 * Public endpoint (no authentication required)
 * 
 * Request body (choose ONE):
 * {
 *   "email": "admin@example.com",
 *   "password": "password123"
 * }
 * OR
 * {
 *   "username": "admin123",
 *   "password": "password123"
 * }
 * 
 * Response 200 OK:
 * {
 *   "success": true,
 *   "message": "Admin logged in successfully",
 *   "data": {
 *     "admin": { id, fullName, username, email, role, isActive, lastLogin },
 *     "accessToken": "JWT token"
 *   }
 * }
 * 
 * Response 400 Bad Request: Validation errors
 * Response 401 Unauthorized: Invalid credentials or inactive account
 */
router.post('/login', authController.login);

/**
 * POST /api/admin/auth/logout
 * Logout authenticated admin
 * 
 * Protected endpoint (requires valid JWT in Authorization header)
 * 
 * Request header:
 * Authorization: Bearer <accessToken>
 * 
 * Response 200 OK:
 * {
 *   "success": true,
 *   "message": "Admin logged out successfully",
 *   "data": { "success": true }
 * }
 * 
 * Response 401 Unauthorized: Missing or invalid token
 */
router.post('/logout', verifyAuthToken, authController.logout);

/**
 * GET /api/admin/auth/profile
 * Get authenticated admin's profile information
 * 
 * Protected endpoint (requires valid JWT in Authorization header)
 * 
 * Request header:
 * Authorization: Bearer <accessToken>
 * 
 * Response 200 OK:
 * {
 *   "success": true,
 *   "message": "Admin profile fetched successfully",
 *   "data": {
 *     "id": "admin_id",
 *     "fullName": "...",
 *     "username": "...",
 *     "email": "...",
 *     "phone": "...",
 *     "role": "admin|super_admin|staff",
 *     "isActive": true,
 *     "lastLogin": "ISO date",
 *     "createdAt": "ISO date",
 *     "updatedAt": "ISO date"
 *   }
 * }
 * 
 * Response 401 Unauthorized: Missing or invalid token
 * Response 404 Not Found: Admin not found
 */
router.get('/profile', verifyAuthToken, authController.getProfile);

module.exports = router;
