/**
 * Express Application Setup
 * Configures middleware, routes, and error handling
 */

const express = require('express');
const cors = require('cors');

const authRoutes = require('./modules/auth/auth.routes');
const { HTTP_STATUS } = require('./config/constants');
const { formatError } = require('./utils/responseFormatter');

// Create Express app instance
const app = express();

// ============================================
// MIDDLEWARE
// ============================================

// CORS middleware
app.use(cors());

// Body parser middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware (basic)
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.path}`);
  next();
});

// ============================================
// PUBLIC ROUTES
// ============================================

/**
 * Health check endpoint
 * GET /
 * Used to verify server is running
 */
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Bamunugama School Backend API is running',
    timestamp: new Date().toISOString(),
  });
});

/**
 * API status endpoint
 * GET /api/health
 * Detailed health check
 */
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    status: 'healthy',
    timestamp: new Date().toISOString(),
  });
});

// ============================================
// API ROUTES
// ============================================

/**
 * Admin Authentication Routes
 * Base path: /api/admin/auth
 * 
 * POST   /api/admin/auth/register  - Register new admin
 * POST   /api/admin/auth/login     - Login admin
 * POST   /api/admin/auth/logout    - Logout (protected)
 * GET    /api/admin/auth/profile   - Get profile (protected)
 */
app.use('/api/admin/auth', authRoutes);

// ============================================
// 404 NOT FOUND HANDLER
// ============================================

app.use((req, res) => {
  const errorResponse = formatError({
    message: 'Endpoint not found',
    errors: [`${req.method} ${req.path} is not a valid endpoint`],
    statusCode: HTTP_STATUS.NOT_FOUND,
  });

  res.status(HTTP_STATUS.NOT_FOUND).json(errorResponse);
});

// ============================================
// GLOBAL ERROR HANDLER
// ============================================

/**
 * Centralized error handling middleware
 * Catches all errors from routes and middleware
 * 
 * @param {Error} err - Error object
 * @param {Object} req - Express request
 * @param {Object} res - Express response
 * @param {Function} next - Express next middleware
 */
app.use((err, req, res, next) => {
  // Log error
  console.error('❌ Error:', {
    message: err.message,
    stack: err.stack,
    timestamp: new Date().toISOString(),
  });

  // Determine status code
  const statusCode = err.statusCode || HTTP_STATUS.INTERNAL_SERVER_ERROR;
  const message = err.message || 'Internal server error';

  // Format error response
  const errorResponse = formatError({
    message,
    errors: err.errors || [err.message],
    statusCode,
  });

  // Send error response
  res.status(statusCode).json(errorResponse);
});

module.exports = app;
