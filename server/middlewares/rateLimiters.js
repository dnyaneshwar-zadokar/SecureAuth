const rateLimit = require('express-rate-limit');
const config = require('../config/config');

// General API rate limiter
const apiLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  message: 'Too many requests from this IP, please try again in 15 minutes!'
});

// Stricter limiter for authentication routes
const authLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: config.env === 'development' ? 100 : 10, // Increased for development
  message: 'Too many login attempts from this IP, please try again after an hour'
});

module.exports = {
  apiLimiter,
  authLimiter
};
