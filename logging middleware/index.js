/**
 * Logging Middleware - Main Entry Point
 * Exports all logging utilities and middleware
 */

const logger = require('./logger');
const {
  requestLoggingMiddleware,
  errorLoggingMiddleware,
  handleUncaughtException,
  handleUnhandledRejection,
  generateRequestId,
  extractPackageFromUrl
} = require('./middleware');
const config = require('./config');

/**
 * Initialize logging middleware in Express app
 * 
 * Usage:
 *   const express = require('express');
 *   const { initializeLogging } = require('./logging-middleware');
 *   
 *   const app = express();
 *   initializeLogging(app);
 */
function initializeLogging(app, options = {}) {
  // Setup global error handlers
  handleUncaughtException();
  handleUnhandledRejection();

  // Apply middleware to app
  app.use(requestLoggingMiddleware);
  app.use(errorLoggingMiddleware);

  logger.info('Logging middleware initialized', {
    stack: config.STACK,
    consoleLogging: config.CONSOLE_LOGGING,
    remoteLogging: config.REMOTE_LOGGING,
    batchLogging: config.BATCH_LOGS
  });

  // Setup graceful shutdown
  setupGracefulShutdown();
}

/**
 * Setup graceful shutdown to flush pending logs
 */
function setupGracefulShutdown() {
  const shutdown = async (signal) => {
    logger.info(`Received ${signal}, shutting down gracefully...`);
    await logger.shutdown();
    process.exit(0);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

module.exports = {
  initializeLogging,
  logger,
  requestLoggingMiddleware,
  errorLoggingMiddleware,
  handleUncaughtException,
  handleUnhandledRejection,
  generateRequestId,
  extractPackageFromUrl,
  config
};
