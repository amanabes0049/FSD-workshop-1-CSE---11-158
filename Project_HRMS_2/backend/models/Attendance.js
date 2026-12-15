
const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
    employeeId: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ['Present', 'Absent'],
        required: true
    },
    date: {
        type: String,
        required: true
    }
});

// One attendance record per employee per date
attendanceSchema.index(
    { employeeId: 1, date: 1 },
    { unique: true }
);

const Attendance = mongoose.model('Attendance', attendanceSchema);

module.exports = Attendance;
