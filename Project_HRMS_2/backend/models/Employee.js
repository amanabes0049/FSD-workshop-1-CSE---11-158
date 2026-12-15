
const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema({

    employeeId: {
        type: String,
        required: true,
        unique: true
    },

    name: {
        type: String,
        required: true
    },

    email: {
        type: String,
        required: true
    },

    department: {
        type: String,
        required: true
    },

    designation: {
        type: String,
        required: true
    },

    status: {
        type: String,
        default: 'Active'
    }

});

// Create Employee Model
const Employee = mongoose.model('Employee', employeeSchema);

module.exports = Employee;
