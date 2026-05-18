/**
 * Example Usage of Logging Middleware
 * 
 * This file demonstrates how to integrate the logging middleware
 * into an Express.js application
 */

const express = require('express');
const { initializeLogging, logger } = require('./index');

// Create Express app
const app = express();
app.use(express.json());

// Initialize logging middleware
// This should be done early in your app setup
initializeLogging(app);

// Example route
app.get('/api/test', (req, res) => {
  logger.info('Test endpoint called', {
    package: 'api',
    userId: req.query.userId
  });
  
  res.json({ message: 'Test successful' });
});

// Example route with error handling
app.get('/api/users/:id', (req, res) => {
  try {
    const userId = req.params.id;
    
    if (!userId) {
      logger.warn('User ID not provided', {
        package: 'api',
        endpoint: '/api/users/:id'
      });
      return res.status(400).json({ error: 'User ID is required' });
    }

    logger.debug(`Fetching user ${userId}`, {
      package: 'api',
      userId
    });

    // Simulated user fetch
    res.json({ id: userId, name: 'John Doe' });
  } catch (error) {
    logger.error('Error fetching user', {
      error: error.message,
      package: 'api'
    });
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Example database operation logging
app.post('/api/data', async (req, res) => {
  try {
    logger.info('Received data submission', {
      package: 'api',
      dataSize: JSON.stringify(req.body).length
    });

    // Simulated database operation
    const result = await simulateDatabaseWrite(req.body);

    logger.info('Data successfully stored', {
      package: 'database',
      recordId: result.id
    });

    res.json({ success: true, id: result.id });
  } catch (error) {
    logger.error('Data storage failed', {
      error: error.message,
      package: 'database'
    });
    res.status(500).json({ error: 'Failed to store data' });
  }
});

// Simulated functions
async function simulateDatabaseWrite(data) {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ id: Math.random().toString(36).substr(2, 9) });
    }, 100);
  });
}

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  logger.info(`Server started on port ${PORT}`, {
    package: 'server',
    port: PORT
  });
});

// Alternative: Manual logger usage without middleware
// logger.debug('Debug message', { package: 'manual' });
// logger.info('Info message', { package: 'manual' });
// logger.warn('Warning message', { package: 'manual' });
// logger.error('Error message', { package: 'manual' });
// logger.fatal('Fatal message', { package: 'manual' });
