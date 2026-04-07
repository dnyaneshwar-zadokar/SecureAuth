const express = require('express');
const { 
    getStats, 
    getUsers, 
    updateUserRole, 
    toggleAccountLock,
    toggleAccountStatus,
    resetFailedAttempts,
    resetUserPassword,
    deleteUser,
    getAdminLogs,
    getGlobalLogins
} = require('../controllers/adminController');
const { protect, authorize } = require('../middlewares/authMiddleware');

const router = express.Router();

// Apply middleware to all routes in this file
router.use(protect);
router.use(authorize('admin'));

router.get('/stats', getStats);
router.get('/users', getUsers);
router.put('/users/:id/role', updateUserRole);
router.put('/users/:id/lock', toggleAccountLock);
router.put('/users/:id/status', toggleAccountStatus);
router.put('/users/:id/reset-attempts', resetFailedAttempts);
router.put('/users/:id/reset-password', resetUserPassword);
router.delete('/users/:id', deleteUser);
router.get('/logs', getAdminLogs);
router.get('/logins', getGlobalLogins);

module.exports = router;
