const mongoose = require('mongoose');

const adminLogSchema = new mongoose.Schema({
    adminId: {
        type: mongoose.Schema.ObjectId,
        ref: 'User',
        required: true
    },
    adminName: {
        type: String,
        required: true
    },
    action: {
        type: String,
        enum: ['DELETE_USER', 'CHANGE_ROLE', 'LOCK_ACCOUNT', 'UNLOCK_ACCOUNT', 'BLOCK_ACCOUNT', 'UNBLOCK_ACCOUNT', 'RESET_ATTEMPTS', 'RESET_PASSWORD'],
        required: true
    },
    targetUserId: {
        type: mongoose.Schema.ObjectId,
        ref: 'User',
        required: true
    },
    targetUserEmail: {
        type: String
    },
    details: {
        type: String
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('AdminLog', adminLogSchema);
