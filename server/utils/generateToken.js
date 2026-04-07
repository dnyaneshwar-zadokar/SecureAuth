const jwt = require('jsonwebtoken');
const config = require('../config/config');

const generateAccessToken = (id) => {
    return jwt.sign({ id }, config.jwt.secret, {
        expiresIn: config.jwt.expire,
    });
};

const generateRefreshToken = (id) => {
    return jwt.sign({ id }, config.jwt.refreshSecret, {
        expiresIn: config.jwt.refreshExpire,
    });
};

const verifyRefreshToken = (token) => {
    try {
        return jwt.verify(token, config.jwt.refreshSecret);
    } catch (err) {
        return null; // Invalid or expired
    }
}

module.exports = {
    generateAccessToken,
    generateRefreshToken,
    verifyRefreshToken
};
