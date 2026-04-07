const express = require('express');
const { check, validationResult } = require('express-validator');
const { register, login, getMe, logout, refresh } = require('../controllers/authController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

// Validation middleware
const validateRegister = [
    check('name', 'Name is required').not().isEmpty(),
    check('email', 'Please include a valid email').isEmail(),
    check('password', 'Please enter a password with 6 or more characters').isLength({ min: 6 })
];

const validateLogin = [
    check('email', 'Please include a valid email').isEmail(),
    check('password', 'Password is required').exists()
];

const validateRefresh = [
    check('refreshToken', 'Refresh Token is required').exists()
];

const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, error: errors.array().map(e => e.msg).join(', ') });
    }
    next();
};

router.post('/register', validateRegister, handleValidationErrors, register);
router.post('/login', validateLogin, handleValidationErrors, login);
router.post('/refresh', validateRefresh, handleValidationErrors, refresh);
router.get('/me', protect, getMe);
router.get('/logout', protect, logout);

module.exports = router;
