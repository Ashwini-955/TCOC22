/**
 * Express Logging Middleware
 * Automatically logs HTTP requests and responses
 */

const logger = require('./logger');

/**
 * HTTP Request/Response logging middleware
 * Captures request details and response status
 */
function requestLoggingMiddleware(req, res, next) {
  const startTime = Date.now();
  const requestId = generateRequestId();

  // Store original send function
  const originalSend = res.send;

  // Intercept response send
  res.send = function (data) {
    const duration = Date.now() - startTime;
    const metadata = {
      requestId,
      method: req.method,
      url: req.originalUrl,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip,
      userAgent: req.get('user-agent'),
      package: extractPackageFromUrl(req.originalUrl)
    };

    // Determine log level based on status code
    let level = 'info';
    if (res.statusCode >= 500) level = 'error';
    else if (res.statusCode >= 400) level = 'warn';
    else if (res.statusCode >= 200 && res.statusCode < 300) level = 'info';

    const message = `${req.method} ${req.originalUrl} - ${res.statusCode}`;
    logger.log(level, message, metadata);

    // Call original send
    return originalSend.call(this, data);
  };

  next();
}

/**
 * Error logging middleware
 * Captures and logs application errors
 */
function errorLoggingMiddleware(err, req, res, next) {
  const metadata = {
    error: err.message,
    stack: err.stack,
    method: req.method,
    url: req.originalUrl,
    statusCode: err.statusCode || 500,
    package: extractPackageFromUrl(req.originalUrl)
  };

  logger.error(`Error occurred: ${err.message}`, metadata);

  // Pass to default Express error handler
  next(err);
}

/**
 * Handler for uncaught exceptions
 */
function handleUncaughtException() {
  process.on('uncaughtException', (err) => {
    const metadata = {
      error: err.message,
      stack: err.stack,
      type: 'uncaughtException'
    };
    logger.fatal('Uncaught Exception', metadata);
    process.exit(1);
  });
}

/**
 * Handler for unhandled promise rejections
 */
function handleUnhandledRejection() {
  process.on('unhandledRejection', (reason, promise) => {
    const metadata = {
      reason: reason instanceof Error ? reason.message : String(reason),
      type: 'unhandledRejection'
    };
    logger.fatal('Unhandled Promise Rejection', metadata);
  });
}

/**
 * Generate unique request ID for tracking
 */
function generateRequestId() {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Extract package name from URL or use default
 */
function extractPackageFromUrl(url) {
  // Example: /api/users -> users, /auth/login -> auth
  const parts = url.split('/').filter(part => part.length > 0);
  return parts.length > 0 ? parts[0] : 'general';
}

module.exports = {
  requestLoggingMiddleware,
  errorLoggingMiddleware,
  handleUncaughtException,
  handleUnhandledRejection,
  generateRequestId,
  extractPackageFromUrl
};
