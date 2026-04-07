const userService = require('../services/userService');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Update user profile
// @route   PUT /api/v1/users/profile
// @access  Private
exports.updateProfile = asyncHandler(async (req, res, next) => {
    const { name, email } = req.body;

    const user = await userService.updateUserProfile(req.user.id, name, email);

    res.status(200).json({
        success: true,
        data: user
    });
});

// @desc    Delete own account
// @route   DELETE /api/v1/users/account
// @access  Private
exports.deleteAccount = asyncHandler(async (req, res, next) => {
    await userService.deleteUserAccount(req.user.id);

    res.status(200).json({
        success: true,
        data: {}
    });
});
