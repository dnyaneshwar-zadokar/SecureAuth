const adminService = require('../services/adminService');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Get dashboard stats
// @route   GET /api/v1/admin/stats
// @access  Private/Admin
exports.getStats = asyncHandler(async (req, res, next) => {
    const stats = await adminService.getDashboardStats();
    
    res.status(200).json({
        success: true,
        data: stats
    });
});

// @desc    Get all users (with search capabilities)
// @route   GET /api/v1/admin/users
// @access  Private/Admin
exports.getUsers = asyncHandler(async (req, res, next) => {
    const { search } = req.query;
    const users = await adminService.getAllUsers(search);
    
    res.status(200).json({
        success: true,
        count: users.length,
        data: users
    });
});

// @desc    Update user role
// @route   PUT /api/v1/admin/users/:id/role
// @access  Private/Admin
exports.updateUserRole = asyncHandler(async (req, res, next) => {
    const { role } = req.body;

    const user = await adminService.updateUserRole(req.user, req.params.id, role);

    res.status(200).json({
        success: true,
        data: user
    });
});

// @desc    Toggle account lock
// @route   PUT /api/v1/admin/users/:id/lock
// @access  Private/Admin
exports.toggleAccountLock = asyncHandler(async (req, res, next) => {
    const user = await adminService.toggleAccountLock(req.user, req.params.id);

    res.status(200).json({
        success: true,
        data: user
    });
});

// @desc    Toggle account status (Active/Blocked)
// @route   PUT /api/v1/admin/users/:id/status
// @access  Private/Admin
exports.toggleAccountStatus = asyncHandler(async (req, res, next) => {
    const user = await adminService.toggleAccountStatus(req.user, req.params.id);

    res.status(200).json({
        success: true,
        data: user
    });
});

// @desc    Reset user failed login attempts
// @route   PUT /api/v1/admin/users/:id/reset-attempts
// @access  Private/Admin
exports.resetFailedAttempts = asyncHandler(async (req, res, next) => {
    const user = await adminService.resetFailedAttempts(req.user, req.params.id);

    res.status(200).json({
        success: true,
        data: user
    });
});

// @desc    Reset user password
// @route   PUT /api/v1/admin/users/:id/reset-password
// @access  Private/Admin
exports.resetUserPassword = asyncHandler(async (req, res, next) => {
    const { password } = req.body;
    await adminService.resetUserPassword(req.user, req.params.id, password);

    res.status(200).json({
        success: true,
        message: 'Password successfully reset'
    });
});

// @desc    Delete user
// @route   DELETE /api/v1/admin/users/:id
// @access  Private/Admin
exports.deleteUser = asyncHandler(async (req, res, next) => {
    await adminService.deleteUser(req.user, req.params.id);

    res.status(200).json({
        success: true,
        data: {}
    });
});

// @desc    Get admin action logs
// @route   GET /api/v1/admin/logs
// @access  Private/Admin
exports.getAdminLogs = asyncHandler(async (req, res, next) => {
    const logs = await adminService.getAdminLogs();

    res.status(200).json({
        success: true,
        count: logs.length,
        data: logs
    });
});

// @desc    Get global user login history
// @route   GET /api/v1/admin/logins
// @access  Private/Admin
exports.getGlobalLogins = asyncHandler(async (req, res, next) => {
    const logins = await adminService.getGlobalLoginHistory();

    res.status(200).json({
        success: true,
        count: logins.length,
        data: logins
    });
});
