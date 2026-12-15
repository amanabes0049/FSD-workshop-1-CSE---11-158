
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const session = require('express-session');
const Employee = require('./models/Employee');
const Department = require('./models/Department');
const Attendance = require('./models/Attendance');
const Leave = require('./models/Leave');
const User = require('./models/User');
const Payroll = require('./models/Payroll');
const app = express();

app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true
}));

app.use(express.json());

app.use(session({
    secret: 'hrms_demo_secret_key',
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: false,
        maxAge: 1000 * 60 * 60
    }
}));
// Authentication Middleware
const isAuthenticated = (req, res, next) => {
    if (!req.session.user) {
        return res.status(401).json({
            message: 'Please login first'
        });
    }

    next();
};
// Role Authorization Middleware
const authorizeRoles = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.session.user.role)) {
            return res.status(403).json({
                message: 'Access denied: You do not have permission'
            });
        }

        next();
    };
};
// Login API
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Find user by email
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        // Check password
        if (user.password !== password) {
            return res.status(401).json({
                message: 'Invalid password'
            });
        }

        // Store user details in session
req.session.user = {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role
};
// Check Login Status
app.get('/api/auth/me', (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({
            message: 'Not logged in'
        });
    }

    res.status(200).json({
        user: req.session.user
    });
});
// Logout API
app.post('/api/auth/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({
                message: 'Logout failed'
            });
        }

        res.clearCookie('connect.sid');

        res.status(200).json({
            message: 'Logout successful'
        });
    });
});
// Login successful
res.status(200).json({
    message: 'Login successful',
    user: req.session.user
});

    } catch (error) {
        res.status(500).json({
            message: 'Login error',
            error: error.message
        });
    }
});
// Create User API (for testing)
app.post('/api/auth/register', async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(400).json({
                message: 'User already exists'
            });
        }

        const newUser = new User({
            name,
            email,
            password,
            role
        });

        await newUser.save();

        res.status(201).json({
            message: 'User created successfully',
            user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email,
                role: newUser.role
            }
        });

    } catch (error) {
        res.status(500).json({
            message: 'Registration error',
            error: error.message
        });
    }
});
// Test API
app.get('/', (req, res) => {
    res.send('HRMS Backend is running!');
});
app.get('/test-department', (req, res) => {
    res.send('Department route is working!');
});
// Login API
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        if (user.password !== password) {
            return res.status(401).json({
                message: 'Invalid password'
            });
        }

        res.status(200).json({
            message: 'Login successful',
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        res.status(500).json({
            message: 'Login error',
            error: error.message
        });
    }
});
// 1. ADD EMPLOYEE
app.post('/api/employees',  isAuthenticated,
    authorizeRoles('Admin', 'Manager'),async (req, res) => {
    try {
        const employee = new Employee(req.body);

        await employee.save();

        res.status(201).json({
            message: 'Employee added successfully',
            employee
        });
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

// 2. GET ALL EMPLOYEES
app.get('/api/employees',isAuthenticated, async (req, res) => {
    try {
        const employees = await Employee.find();

        res.json(employees);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// 3. UPDATE EMPLOYEE
app.put('/api/employees/:id',isAuthenticated,
    authorizeRoles('Admin', 'Manager'), async (req, res) => {
    try {
        const employee = await Employee.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!employee) {
            return res.status(404).json({
                message: 'Employee not found'
            });
        }

        res.json({
            message: 'Employee updated successfully',
            employee
        });
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

// 4. DELETE EMPLOYEE
app.delete('/api/employees/:id',isAuthenticated,
    authorizeRoles('Admin', 'Manager'), async (req, res) => {
    try {
        const employee = await Employee.findByIdAndDelete(
            req.params.id
        );

        if (!employee) {
            return res.status(404).json({
                message: 'Employee not found'
            });
        }

        res.json({
            message: 'Employee deleted successfully'
        });
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});
// ADD DEPARTMENT
app.post('/api/departments', isAuthenticated,
    authorizeRoles('Admin'), async (req, res) => {
    try {
        const department = new Department(req.body);
        await department.save();
        res.status(201).json(department);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// GET ALL DEPARTMENTS
app.get('/api/departments',isAuthenticated,
    authorizeRoles('Admin'),async (req, res) => {
    try {
        const departments = await Department.find();
        res.json(departments);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// UPDATE DEPARTMENT
app.put('/api/departments/:id',isAuthenticated,
    authorizeRoles('Admin'),async (req, res) => {
    try {
        const department = await Department.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!department) {
            return res.status(404).json({ message: 'Department not found' });
        }

        res.json(department);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// DELETE DEPARTMENT
app.delete('/api/departments/:id', isAuthenticated,
    authorizeRoles('Admin'), async (req, res) => {
    try {
        const department = await Department.findByIdAndDelete(req.params.id);

        if (!department) {
            return res.status(404).json({ message: 'Department not found' });
        }

        res.json({ message: 'Department deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 1. ADD ATTENDANCE
app.post('/api/attendance', isAuthenticated, authorizeRoles('Admin', 'Manager'), async (req, res) => {
    try {
        const attendance = new Attendance(req.body);
        await attendance.save();

        res.status(201).json(attendance);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// 2. GET ALL ATTENDANCE
app.get('/api/attendance',isAuthenticated, async (req, res) => {
    try {
        const records = await Attendance.find();
        res.json(records);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 3. UPDATE ATTENDANCE
app.put('/api/attendance/bulk', isAuthenticated, authorizeRoles('Admin', 'Manager'), async (req, res) => {
    try {
        const { records } = req.body;
        if (!Array.isArray(records) || records.length === 0) {
            return res.status(400).json({ message: 'At least one attendance record is required' });
        }
        await Attendance.bulkWrite(records.map(({ employeeId, date, status }) => ({
            updateOne: {
                filter: { employeeId, date },
                update: { $set: { employeeId, date, status } },
                upsert: true
            }
        })));
        res.json({ message: 'Attendance saved successfully' });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

app.put('/api/attendance/:id', isAuthenticated, authorizeRoles('Admin', 'Manager'), async (req, res) => {
    try {
        const record = await Attendance.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!record) {
            return res.status(404).json({
                message: 'Attendance not found'
            });
        }

        res.json(record);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// 4. DELETE ATTENDANCE
app.delete('/api/attendance/:id', isAuthenticated,
    authorizeRoles('Admin', 'Manager'),async (req, res) => {
    try {
        const record = await Attendance.findByIdAndDelete(req.params.id);

        if (!record) {
            return res.status(404).json({
                message: 'Attendance not found'
            });
        }

        res.json({ message: 'Attendance deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// ADD LEAVE REQUEST
app.post('/api/leaves',  isAuthenticated,async (req, res) => {
    try {
        const leave = new Leave(req.body);
        await leave.save();
        res.status(201).json(leave);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// GET ALL LEAVE REQUESTS
app.get('/api/leaves',isAuthenticated, async (req, res) => {
    try {
        const leaves = await Leave.find();
        res.json(leaves);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// UPDATE LEAVE STATUS
app.put('/api/leaves/:id',isAuthenticated,
    authorizeRoles('Admin', 'Manager'), async (req, res) => {
    try {
        const leave = await Leave.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!leave) {
            return res.status(404).json({ message: 'Leave request not found' });
        }

        res.json(leave);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// DELETE LEAVE REQUEST
app.delete('/api/leaves/:id',  isAuthenticated,
    authorizeRoles('Admin'),async (req, res) => {
    try {
        const leave = await Leave.findByIdAndDelete(req.params.id);

        if (!leave) {
            return res.status(404).json({ message: 'Leave request not found' });
        }

        res.json({ message: 'Leave request deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// MongoDB Connection
// PAYROLL MANAGEMENT
app.post('/api/payroll', isAuthenticated, authorizeRoles('Admin', 'Manager'), async (req, res) => {
    try {
        const { basicSalary, allowances = 0, deductions = 0 } = req.body;
        const payroll = new Payroll({
            ...req.body,
            basicSalary: Number(basicSalary),
            allowances: Number(allowances),
            deductions: Number(deductions),
            netSalary: Number(basicSalary) + Number(allowances) - Number(deductions)
        });
        await payroll.save();
        res.status(201).json(payroll);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

app.get('/api/payroll', isAuthenticated, async (req, res) => {
    try {
        const payroll = await Payroll.find().sort({ month: -1, employeeName: 1 });
        res.json(payroll);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

app.put('/api/payroll/:id', isAuthenticated, authorizeRoles('Admin', 'Manager'), async (req, res) => {
    try {
        const { basicSalary, allowances = 0, deductions = 0 } = req.body;
        const update = {
            ...req.body,
            basicSalary: Number(basicSalary),
            allowances: Number(allowances),
            deductions: Number(deductions),
            netSalary: Number(basicSalary) + Number(allowances) - Number(deductions)
        };
        const payroll = await Payroll.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true });
        if (!payroll) return res.status(404).json({ message: 'Payroll record not found' });
        res.json(payroll);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

app.delete('/api/payroll/:id', isAuthenticated, authorizeRoles('Admin', 'Manager'), async (req, res) => {
    try {
        const payroll = await Payroll.findByIdAndDelete(req.params.id);
        if (!payroll) return res.status(404).json({ message: 'Payroll record not found' });
        res.json({ message: 'Payroll record deleted successfully' });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// MongoDB Connection
mongoose.connect('mongodb://127.0.0.1:27017/hrms')
    .then(() => {
        console.log('MongoDB Connected Successfully');

        app.listen(5000, () => {
            console.log('Server running on port 5000');
        });
    })
    .catch((error) => {
        console.log('MongoDB Connection Error:', error);
    });
