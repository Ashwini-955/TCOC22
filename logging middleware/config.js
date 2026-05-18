/**
 * Logging Middleware Configuration
 * Configure logging levels, endpoints, and behavior
 */

module.exports = {
  // Logging service endpoint
  LOG_SERVICE_URL: process.env.LOG_SERVICE_URL || 'http://4.224.186.213/evaluation-service/logs',
  
  // Authorization credentials for logging service
  CLIENT_ID: process.env.CLIENT_ID,
  CLIENT_SECRET: process.env.CLIENT_SECRET,
  AUTH_TOKEN: process.env.AUTH_TOKEN,
  
  // Stack identifier (backend or frontend)
  STACK: process.env.STACK || 'backend',
  
  // Allowed log levels in ascending order of severity
  LOG_LEVELS: {
    debug: 0,
    info: 1,
    warn: 2,
    error: 3,
    fatal: 4
  },
  
  // Minimum log level to send to remote service
  // Only logs at or above this level will be sent to the logging service
  MIN_LOG_LEVEL: process.env.MIN_LOG_LEVEL || 'info',
  
  // Enable console logging
  CONSOLE_LOGGING: process.env.CONSOLE_LOGGING !== 'false',
  
  // Enable remote logging to the logging service
  REMOTE_LOGGING: process.env.REMOTE_LOGGING !== 'false',
  
  // Batch logging configuration
  BATCH_LOGS: process.env.BATCH_LOGS === 'true',
  BATCH_SIZE: parseInt(process.env.BATCH_SIZE) || 10,
  BATCH_TIMEOUT_MS: parseInt(process.env.BATCH_TIMEOUT_MS) || 5000,
  
  // Timeout for logging service requests (milliseconds)
  LOGGING_SERVICE_TIMEOUT: parseInt(process.env.LOGGING_SERVICE_TIMEOUT) || 5000,
  
  // Retry configuration
  MAX_RETRIES: parseInt(process.env.MAX_RETRIES) || 3,
  RETRY_DELAY_MS: parseInt(process.env.RETRY_DELAY_MS) || 1000,
  
  // Package field for categorization
  DEFAULT_PACKAGE: process.env.DEFAULT_PACKAGE || 'general'
};
