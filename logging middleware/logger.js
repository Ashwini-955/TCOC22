/**
 * Logger Utility
 * Handles local logging and communication with the remote logging service
 */

const axios = require('axios');
const config = require('./config');

class Logger {
  constructor() {
    this.queue = [];
    this.batchTimeout = null;
    this.requestInProgress = false;
  }

  /**
   * Format log message with timestamp
   */
  formatMessage(level, message, metadata = {}) {
    const timestamp = new Date().toISOString();
    return {
      timestamp,
      level: level.toLowerCase(),
      message,
      metadata,
      stack: config.STACK,
      package: metadata.package || config.DEFAULT_PACKAGE
    };
  }

  /**
   * Console log with color coding
   */
  consoleLog(level, message, metadata = {}) {
    if (!config.CONSOLE_LOGGING) return;

    const colors = {
      debug: '\x1b[36m',    // Cyan
      info: '\x1b[32m',     // Green
      warn: '\x1b[33m',     // Yellow
      error: '\x1b[31m',    // Red
      fatal: '\x1b[35m'     // Magenta
    };

    const resetColor = '\x1b[0m';
    const color = colors[level.toLowerCase()] || '';
    const timestamp = new Date().toISOString();

    console.log(
      `${color}[${timestamp}] [${level.toUpperCase()}]${resetColor} ${message}`,
      Object.keys(metadata).length > 0 ? metadata : ''
    );
  }

  /**
   * Send log to remote logging service
   */
  async sendToService(logData) {
    if (!config.REMOTE_LOGGING) return;

    try {
      const response = await axios.post(config.LOG_SERVICE_URL, logData, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${config.AUTH_TOKEN}`
        },
        timeout: config.LOGGING_SERVICE_TIMEOUT
      });

      return response.data;
    } catch (error) {
      console.error('Error sending log to service:', error.message);
      // Don't throw - logging failures shouldn't crash the application
    }
  }

  /**
   * Retry logic for failed log submissions
   */
  async sendWithRetry(logData, retryCount = 0) {
    try {
      await this.sendToService(logData);
    } catch (error) {
      if (retryCount < config.MAX_RETRIES) {
        const delay = config.RETRY_DELAY_MS * Math.pow(2, retryCount); // Exponential backoff
        await new Promise(resolve => setTimeout(resolve, delay));
        return this.sendWithRetry(logData, retryCount + 1);
      }
    }
  }

  /**
   * Queue log for batch processing
   */
  queueLog(logData) {
    this.queue.push(logData);

    if (this.queue.length >= config.BATCH_SIZE) {
      this.flushBatch();
    } else if (!this.batchTimeout) {
      this.batchTimeout = setTimeout(() => this.flushBatch(), config.BATCH_TIMEOUT_MS);
    }
  }

  /**
   * Send queued logs in batch
   */
  async flushBatch() {
    if (this.batchTimeout) {
      clearTimeout(this.batchTimeout);
      this.batchTimeout = null;
    }

    if (this.queue.length === 0) return;
    if (this.requestInProgress) return;

    this.requestInProgress = true;
    const batch = this.queue.splice(0, config.BATCH_SIZE);

    try {
      await this.sendWithRetry(batch);
    } finally {
      this.requestInProgress = false;
      if (this.queue.length > 0) {
        this.batchTimeout = setTimeout(() => this.flushBatch(), config.BATCH_TIMEOUT_MS);
      }
    }
  }

  /**
   * Check if log level should be sent to service
   */
  shouldLog(level) {
    const minLevel = config.MIN_LOG_LEVEL.toLowerCase();
    return config.LOG_LEVELS[level.toLowerCase()] >= config.LOG_LEVELS[minLevel];
  }

  /**
   * Main logging function
   */
  async log(level, message, metadata = {}) {
    const logData = this.formatMessage(level, message, metadata);

    // Always log to console based on configuration
    this.consoleLog(level, message, metadata);

    // Send to remote service if appropriate level and remote logging enabled
    if (this.shouldLog(level)) {
      if (config.BATCH_LOGS) {
        this.queueLog(logData);
      } else {
        await this.sendWithRetry(logData);
      }
    }

    return logData;
  }

  /**
   * Log level specific methods
   */
  debug(message, metadata = {}) {
    return this.log('debug', message, metadata);
  }

  info(message, metadata = {}) {
    return this.log('info', message, metadata);
  }

  warn(message, metadata = {}) {
    return this.log('warn', message, metadata);
  }

  error(message, metadata = {}) {
    return this.log('error', message, metadata);
  }

  fatal(message, metadata = {}) {
    return this.log('fatal', message, metadata);
  }

  /**
   * Flush all pending logs before shutdown
   */
  async shutdown() {
    if (config.BATCH_LOGS) {
      await this.flushBatch();
    }
    console.log('Logger shutdown complete');
  }
}

module.exports = new Logger();
