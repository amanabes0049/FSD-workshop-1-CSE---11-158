
const mongoose = require('mongoose');

const leaveSchema = new mongoose.Schema({
    employee: {
        type: String,
        required: true
    },
    type: {
        type: String,
        required: true
    },
    from: {
        type: String,
        required: true
    },
    to: {
        type: String,
        required: true
    },
    reason: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ['Pending', 'Approved', 'Rejected'],
        default: 'Pending'
    }
});

const Leave = mongoose.model('Leave', leaveSchema);

module.exports = Leave;
