const User = require('../models/User');
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require('../utils/generateToken');
const AppError = require('../utils/AppError');
const UAParser = require('ua-parser-js');

const MAX_LOGIN_ATTEMPTS = 5;
const LOCK_TIME = 15 * 60 * 1000; // 15 minutes

exports.registerUser = async (name, email, password) => {
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new AppError('User already exists', 400);
  }

  const user = await User.create({
    name,
    email,
    password
  });

  const accessToken = generateAccessToken(user._id);
  const refreshToken = generateRefreshToken(user._id);

  return { user, accessToken, refreshToken };
};

exports.loginUser = async (email, password, req) => {
  if (!email || !password) {
    throw new AppError('Please provide an email and password', 400);
  }

  const user = await User.findOne({ email }).select('+password +failedAttempts +lockUntil +loginHistory +accountStatus +activityCount');
  if (!user) {
    throw new AppError('Invalid credentials', 401);
  }

  // 0. Check if Account is Administratively Blocked
  if (user.accountStatus === 'Blocked') {
    throw new AppError('Your account has been administratively blocked. Please contact support.', 403);
  }

  // 1. Check if Account is Locked
  if (user.isLocked) {
    const lockTimeRemaining = Math.ceil((user.lockUntil - Date.now()) / 1000 / 60);
    throw new AppError(`Account is temporarily locked due to multiple failed login attempts. Please try again after ${lockTimeRemaining} minutes.`, 403);
  }

  // 2. Password Verification
  const isMatch = await user.matchPassword(password);
  
  if (!isMatch) {
    // Increment failed attempts
    user.failedAttempts += 1;
    if (user.failedAttempts >= MAX_LOGIN_ATTEMPTS) {
      user.lockUntil = Date.now() + LOCK_TIME;
      await user.save();
      throw new AppError('Account is temporarily locked due to multiple failed login attempts. Please try again after 15 minutes.', 403);
    }
    await user.save();
    throw new AppError('Invalid credentials', 401);
  }

  // 3. Successful Login - Reset Lock & Failed Attempts, Update Stats
  user.failedAttempts = 0;
  user.lockUntil = undefined;
  user.lastLogin = Date.now();
  user.activityCount += 1;

  // 4. Device and Session Tracking
  const parser = new UAParser(req.headers['user-agent']);
  const browser = parser.getBrowser().name || 'Unknown Browser';
  const os = parser.getOS().name || 'Unknown OS';
  const device = parser.getDevice().type || 'Desktop';
  const ip = req.ip || req.connection.remoteAddress;

  const currentLogin = {
    browser,
    os,
    device,
    ip,
    userAgent: req.headers['user-agent']
  };

  user.loginHistory.push(currentLogin);

  // Keep only the last 10 logins
  if (user.loginHistory.length > 10) {
    user.loginHistory = user.loginHistory.slice(-10);
  }

  await user.save();

  const accessToken = generateAccessToken(user._id);
  const refreshToken = generateRefreshToken(user._id);

  return { user, accessToken, refreshToken };
};

exports.refreshUserToken = async (token) => {
  if (!token) throw new AppError('Refresh Token is required', 401);

  const decoded = verifyRefreshToken(token);
  if (!decoded) throw new AppError('Invalid or expired refresh token. Please log in again.', 401);

  const user = await User.findById(decoded.id);
  if (!user) throw new AppError('User belonging to this token no longer exists.', 401);

  const accessToken = generateAccessToken(user._id);
  const refreshToken = generateRefreshToken(user._id); // Issue a new rotating refresh token

  return { accessToken, refreshToken };
};

exports.getUserDetails = async (userId) => {
  const user = await User.findById(userId).select('+loginHistory');
  if (!user) {
    throw new AppError('User not found', 404);
  }
  return user;
};
