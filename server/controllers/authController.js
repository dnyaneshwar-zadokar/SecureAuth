const authService = require('../services/authService');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Register user
// @route   POST /api/v1/auth/register
// @access  Public
exports.register = asyncHandler(async (req, res, next) => {
    const { name, email, password } = req.body;
    
    // We get both tokens
    const { user, accessToken, refreshToken } = await authService.registerUser(name, email, password);

    res.status(201).json({
        success: true,
        accessToken,
        refreshToken,
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            loginHistory: user.loginHistory || []
        }
    });
});

// @desc    Login user
// @route   POST /api/v1/auth/login
// @access  Public
exports.login = asyncHandler(async (req, res, next) => {
    const { email, password } = req.body;

    // Need to pass `req` explicitly to allow user-agent extraction
    const { user, accessToken, refreshToken } = await authService.loginUser(email, password, req);

    res.status(200).json({
        success: true,
        accessToken,
        refreshToken,
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            loginHistory: user.loginHistory || []
        }
    });
});

// @desc    Refresh Access Token
// @route   POST /api/v1/auth/refresh
// @access  Public
exports.refresh = asyncHandler(async (req, res, next) => {
    const { refreshToken } = req.body;
    
    const tokens = await authService.refreshUserToken(refreshToken);

    res.status(200).json({
        success: true,
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken
    });
});

// @desc    Get current logged in user
// @route   GET /api/v1/auth/me
// @access  Private
exports.getMe = asyncHandler(async (req, res, next) => {
    const user = await authService.getUserDetails(req.user.id);
    
    res.status(200).json({
        success: true,
        data: user
    });
});

// @desc    Log user out
// @route   GET /api/v1/auth/logout
// @access  Private
exports.logout = asyncHandler(async (req, res, next) => {
    res.status(200).json({
        success: true,
        data: {}
    });
});
