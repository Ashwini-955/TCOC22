# Logging Middleware

A comprehensive logging middleware for Express.js applications that integrates with a centralized logging service.

## Features

- **Multi-level logging**: debug, info, warn, error, fatal
- **Remote logging**: Send logs to a centralized logging service
- **Batch processing**: Optional log batching for efficiency
- **HTTP middleware**: Automatic request/response logging
- **Error handling**: Global error handlers for uncaught exceptions and promise rejections
- **Graceful shutdown**: Flush pending logs on application shutdown
- **Configurable**: Environment-based configuration for all settings
- **Request tracking**: Unique request IDs for distributed tracing

## Installation

```bash
npm install
```

## Configuration

Configure the middleware using environment variables:

```bash
# Logging service endpoint
LOG_SERVICE_URL=http://4.224.186.213/evaluation-service/logs

# Authentication
CLIENT_ID=your_client_id
CLIENT_SECRET=your_client_secret
AUTH_TOKEN=your_auth_token

# Stack identifier
STACK=backend  # or 'frontend'

# Logging behavior
MIN_LOG_LEVEL=info  # debug, info, warn, error, fatal
CONSOLE_LOGGING=true
REMOTE_LOGGING=true

# Batch configuration
BATCH_LOGS=false
BATCH_SIZE=10
BATCH_TIMEOUT_MS=5000

# Service configuration
LOGGING_SERVICE_TIMEOUT=5000
MAX_RETRIES=3
RETRY_DELAY_MS=1000

# Package categorization
DEFAULT_PACKAGE=general
```

## Usage

### Basic Integration

```javascript
const express = require('express');
const { initializeLogging, logger } = require('./logging-middleware');

const app = express();

// Initialize logging middleware
initializeLogging(app);

app.get('/api/test', (req, res) => {
  logger.info('Test endpoint called');
  res.json({ message: 'Success' });
});

app.listen(3000);
```

### Using the Logger Directly

```javascript
const { logger } = require('./logging-middleware');

// Log at different levels
logger.debug('Debug message', { userId: 123 });
logger.info('User logged in', { userId: 123 });
logger.warn('Rate limit approaching', { userId: 123 });
logger.error('Authentication failed', { userId: 123, reason: 'invalid_token' });
logger.fatal('Database connection lost', { connectionString: '...' });
```

### Available Methods

#### `logger.debug(message, metadata)`
Log debug-level messages. Not sent to remote service by default.

#### `logger.info(message, metadata)`
Log informational messages.

#### `logger.warn(message, metadata)`
Log warning messages.

#### `logger.error(message, metadata)`
Log error messages.

#### `logger.fatal(message, metadata)`
Log fatal error messages. Indicates critical application failure.

### Metadata

All log methods accept an optional metadata object:

```javascript
logger.info('User action completed', {
  userId: user.id,
  action: 'login',
  timestamp: new Date(),
  customField: 'custom_value'
});
```

The `package` field can be used for categorization:

```javascript
logger.info('User registered', {
  package: 'auth',
  userId: user.id
});
```

## Logging Service API

The middleware sends logs to the configured logging service endpoint with the following structure:

```json
{
  "timestamp": "2024-05-18T10:30:00.000Z",
  "level": "info",
  "message": "User registered",
  "metadata": {
    "userId": "12345",
    "package": "auth"
  },
  "stack": "backend",
  "package": "auth"
}
```

### Log Levels

The logging service accepts the following log levels (in order of severity):
- `debug` (0)
- `info` (1)
- `warn` (2)
- `error` (3)
- `fatal` (4)

### Stack Values

- `backend` - Logs from backend services
- `frontend` - Logs from frontend/client applications

### Security

- The logging service is a protected route requiring authorization
- Include `AUTH_TOKEN` in environment variables for authentication
- Tokens are sent via `Authorization: Bearer` header

## Middleware

### Request Logging Middleware

Automatically logs all HTTP requests and responses:

```
[2024-05-18T10:30:00.000Z] [INFO] POST /api/users - 201
{
  requestId: 'request-id-123',
  method: 'POST',
  url: '/api/users',
  statusCode: 201,
  duration: '45ms',
  ip: '192.168.1.1',
  userAgent: '...'
}
```

### Error Logging Middleware

Automatically captures and logs errors:

```javascript
app.use(errorLoggingMiddleware);
```

## Batch Processing

Enable batch processing for high-volume logging:

```bash
BATCH_LOGS=true
BATCH_SIZE=10
BATCH_TIMEOUT_MS=5000
```

With batch processing:
- Logs are queued locally
- Batch is sent when size reaches `BATCH_SIZE`
- Batch is sent after `BATCH_TIMEOUT_MS` milliseconds
- Pending logs are flushed on application shutdown

## Retry Logic

Failed log submissions are retried with exponential backoff:

```bash
MAX_RETRIES=3
RETRY_DELAY_MS=1000
```

Retry delays: 1s, 2s, 4s (exponential backoff)

## Graceful Shutdown

The middleware automatically handles graceful shutdown:

```javascript
// Logs are flushed when application receives SIGTERM or SIGINT
// Ensure proper cleanup before process exit
```

## Error Handling

Global error handlers are automatically set up:

### Uncaught Exceptions

```javascript
process.on('uncaughtException', (err) => {
  logger.fatal('Uncaught Exception', { error: err.message });
  process.exit(1);
});
```

### Unhandled Promise Rejections

```javascript
process.on('unhandledRejection', (reason) => {
  logger.fatal('Unhandled Promise Rejection', { reason });
});
```

## Performance Considerations

1. **Disable Remote Logging in Tests**
   ```bash
   REMOTE_LOGGING=false
   ```

2. **Enable Batch Processing for High-Volume Logging**
   ```bash
   BATCH_LOGS=true
   ```

3. **Adjust Timeout and Retry Settings**
   - Reduce `MAX_RETRIES` for faster failure
   - Increase `LOGGING_SERVICE_TIMEOUT` for slow networks

4. **Filter Log Levels**
   ```bash
   MIN_LOG_LEVEL=warn  # Only send warn, error, fatal
   ```

## Development

See `example.js` for complete working example.

```bash
# Create .env file with configuration
cat > .env << EOF
LOG_SERVICE_URL=http://4.224.186.213/evaluation-service/logs
CLIENT_ID=your_id
CLIENT_SECRET=your_secret
AUTH_TOKEN=your_token
STACK=backend
MIN_LOG_LEVEL=debug
EOF

# Run example
node example.js
```

## File Structure

```
logging middleware/
├── index.js              # Main entry point
├── logger.js             # Core logger class
├── middleware.js         # Express middleware
├── config.js             # Configuration
├── example.js            # Usage example
├── README.md             # This file
└── package.json          # Dependencies
```

## API Reference

### initializeLogging(app, options)

Initializes the logging middleware in an Express application.

**Parameters:**
- `app` (Express.Application) - Express app instance
- `options` (Object) - Optional configuration overrides

**Example:**
```javascript
initializeLogging(app);
```

### logger.log(level, message, metadata)

Generic log function.

**Parameters:**
- `level` (String) - Log level: debug, info, warn, error, fatal
- `message` (String) - Log message
- `metadata` (Object) - Optional metadata

**Returns:** Promise

### logger.shutdown()

Flushes all pending logs and shuts down the logger.

**Returns:** Promise

## License

ISC
