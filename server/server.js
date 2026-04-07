require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');

const config = require('./config/config');
const logger = require('./utils/logger');
const securityMiddleware = require('./middlewares/securityMiddleware');
const { apiLimiter, authLimiter } = require('./middlewares/rateLimiters');
const { errorHandler } = require('./middlewares/errorMiddleware');
const morgan = require('morgan');

const app = express();

// Request API Logging using morgan streamed to winston
const morganFormat = config.env === 'development' ? 'dev' : 'combined';
app.use(morgan(morganFormat, {
  stream: {
    write: (message) => logger.info(message.trim())
  }
}));

// Set security middlewares
securityMiddleware(app);

// Apply general API rate limiter
app.use('/api', apiLimiter);

// Mount routes with specific limits for Auth
app.use('/api/v1/auth', authLimiter, require('./routes/authRoutes'));
app.use('/api/v1/users', require('./routes/userRoutes'));
app.use('/api/v1/admin', require('./routes/adminRoutes'));

// Undefined routes handler
app.use((req, res, next) => {
    const AppError = require('./utils/AppError');
    next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});

// Centralized error handler
app.use(errorHandler);

let server;

const startServer = async () => {
    try {
        await mongoose.connect(config.mongoUri);
        logger.info(`MongoDB Connected successfully.`);

        if (process.env.NODE_ENV !== 'production' || !process.env.VERCEL) {
            server = app.listen(config.port, () => {
                logger.info(`Server running in ${config.env} mode on port ${config.port}`);
            });
        }

    } catch (error) {
        logger.error(`Error connecting to MongoDB: ${error.message}`);
        // Only exit if not in Vercel
        if (!process.env.VERCEL) {
            process.exit(1);
        }
    }
};

startServer();

module.exports = app;

// Graceful Shutdown
process.on('unhandledRejection', (err) => {
    logger.error('UNHANDLED REJECTION! 💥 Shutting down...');
    logger.error(err.name, err.message);
    if (server) {
        server.close(() => process.exit(1));
    } else {
        process.exit(1);
    }
});

process.on('SIGTERM', () => {
    logger.info('👋 SIGTERM RECEIVED. Shutting down gracefully');
    if (server) {
        server.close(() => {
            logger.info('💥 Process terminated!');
            mongoose.connection.close(false, () => {
                process.exit(0);
            });
        });
    }
});
