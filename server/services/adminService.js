const User = require('../models/User');
const AdminLog = require('../models/AdminLog');
const AppError = require('../utils/AppError');
const bcrypt = require('bcryptjs');

// Utility to create a log entry
const logAction = async (adminId, adminName, action, targetUserId, targetUserEmail, details) => {
    await AdminLog.create({
        adminId,
        adminName,
        action,
        targetUserId,
        targetUserEmail,
        details
    });
};

exports.getDashboardStats = async () => {
    const totalUsers = await User.countDocuments();
    
    // An active user is one without a future lockUntil date
    const activeUsers = await User.countDocuments({
        $or: [
            { lockUntil: { $exists: false } },
            { lockUntil: null },
            { lockUntil: { $lte: Date.now() } }
        ]
    });

    const lockedUsers = totalUsers - activeUsers;

    // Recent registrations (last 7 days)
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const recentRegistrations = await User.countDocuments({ createdAt: { $gte: sevenDaysAgo } });

    // Aggregate failed attempts across all users
    const failedAttemptsAgg = await User.aggregate([
        { $group: { _id: null, total: { $sum: '$failedAttempts' } } }
    ]);
    const totalFailedAttempts = failedAttemptsAgg.length > 0 ? failedAttemptsAgg[0].total : 0;

    return { 
        totalUsers, 
        activeUsers, 
        lockedUsers, 
        recentRegistrations,
        totalFailedAttempts
    };
};

exports.getGlobalLoginHistory = async () => {
    // This requires aggregation to pull nested history from all users
    const users = await User.find({ 'loginHistory.0': { $exists: true } })
        .select('name email loginHistory')
        .limit(20);

    let allLogins = [];
    users.forEach(user => {
        user.loginHistory.forEach(history => {
            allLogins.push({
                userName: user.name,
                userEmail: user.email,
                ...history.toObject()
            });
        });
    });

    // Sort by timestamp descending
    allLogins.sort((a, b) => b.timestamp - a.timestamp);
    
    return allLogins.slice(0, 50); // Return top 50
};

exports.getAllUsers = async (searchQuery) => {
    let query = {};
    if (searchQuery) {
        query = {
            $or: [
                { name: { $regex: searchQuery, $options: 'i' } },
                { email: { $regex: searchQuery, $options: 'i' } }
            ]
        };
    }
    
    // Exclude passwords
    const users = await User.find(query).sort({ createdAt: -1 });
    // Map to include virtual isLocked field explicitly in response
    return users.map(user => {
        const userObj = user.toObject({ virtuals: true });
        // Don't send sensitive auth data
        delete userObj.password;
        return userObj;
    });
};

exports.updateUserRole = async (admin, userId, role) => {
    if (!role || !['user', 'admin'].includes(role)) {
        throw new AppError('Valid role is required (user or admin)', 400);
    }

    const user = await User.findByIdAndUpdate(userId, { role }, {
        new: true,
        runValidators: true
    });

    if (!user) {
        throw new AppError('User not found', 404);
    }

    await logAction(admin._id, admin.name, 'CHANGE_ROLE', user._id, user.email, `Role changed to ${role}`);

    const userObj = user.toObject({ virtuals: true });
    return userObj;
};

exports.toggleAccountLock = async (admin, userId) => {
    const user = await User.findById(userId);
    if (!user) {
        throw new AppError('User not found', 404);
    }

    let action;
    if (user.isLocked) {
        // Unlock
        user.lockUntil = undefined;
        user.failedAttempts = 0;
        action = 'UNLOCK_ACCOUNT';
    } else {
        // Lock (e.g. for 100 years practically locks it)
        user.lockUntil = new Date('2100-01-01');
        action = 'LOCK_ACCOUNT';
    }

    await user.save({ validateBeforeSave: false });

    await logAction(admin._id, admin.name, action, user._id, user.email, `Account ${action === 'LOCK_ACCOUNT' ? 'locked' : 'unlocked'}`);

    return user.toObject({ virtuals: true });
};

exports.toggleAccountStatus = async (admin, userId) => {
    const user = await User.findById(userId);
    if (!user) {
        throw new AppError('User not found', 404);
    }

    const oldStatus = user.accountStatus;
    user.accountStatus = oldStatus === 'Active' ? 'Blocked' : 'Active';
    
    await user.save({ validateBeforeSave: false });

    const action = user.accountStatus === 'Blocked' ? 'BLOCK_ACCOUNT' : 'UNBLOCK_ACCOUNT';
    await logAction(admin._id, admin.name, action, user._id, user.email, `Account status changed from ${oldStatus} to ${user.accountStatus}`);

    return user.toObject({ virtuals: true });
};

exports.resetFailedAttempts = async (admin, userId) => {
    const user = await User.findById(userId);
    if (!user) {
        throw new AppError('User not found', 404);
    }

    user.failedAttempts = 0;
    user.lockUntil = undefined;
    
    await user.save({ validateBeforeSave: false });

    await logAction(admin._id, admin.name, 'RESET_ATTEMPTS', user._id, user.email, 'Admin manually reset failed login attempts');

    return user.toObject({ virtuals: true });
};

exports.resetUserPassword = async (admin, userId, newPassword) => {
    const user = await User.findById(userId);
    if (!user) {
        throw new AppError('User not found', 404);
    }

    if (!newPassword || newPassword.length < 6) {
        throw new AppError('Password must be at least 6 characters', 400);
    }

    user.password = newPassword;
    user.failedAttempts = 0;
    user.lockUntil = undefined; // Unlock if they were locked
    
    await user.save(); // pre-save hook will hash it

    await logAction(admin._id, admin.name, 'RESET_PASSWORD', user._id, user.email, 'Admin force-reset password');

    return true;
};

exports.deleteUser = async (admin, userId) => {
    const user = await User.findByIdAndDelete(userId);
    if (!user) {
        throw new AppError('User not found', 404);
    }

    await logAction(admin._id, admin.name, 'DELETE_USER', user._id, user.email, 'User deleted permanently');

    return true;
};

exports.getAdminLogs = async () => {
    return await AdminLog.find().sort({ createdAt: -1 }).limit(100);
};
