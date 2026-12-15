
// import { useState } from 'react';
// import './App.css';

import { useState, useEffect } from 'react';
import API from './services/api';
import './App.css';
function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
const [loginEmail, setLoginEmail] = useState('');
const [loginPassword, setLoginPassword] = useState('');
const [loginError, setLoginError] = useState('');
const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');

    try {
        const response = await API.post('/auth/login', {
            email: loginEmail,
            password: loginPassword
        });

        setCurrentUser(response.data.user);
        setLoggedIn(true);

    } catch (error) {
        setLoginError(
            error.response?.data?.message || 'Login failed'
        );
    }
};
  const [activePage, setActivePage] = useState('Dashboard');

  // Employee records
  const [employees, setEmployees] = useState([]);
   async function fetchEmployees() {
  try {
    const response = await API.get('/employees');

    const formattedEmployees = response.data.map((emp) => ({
      id: emp.employeeId,
      mongoId: emp._id,
      name: emp.name,
      email: emp.email,
      department: emp.department,
      designation: emp.designation
    }));

    setEmployees(formattedEmployees);

  } catch (error) {
    console.error('Error fetching employees:', error);
    alert('Unable to load employees from database.');
  }
}
async function fetchDepartments() {
    try {
        const response = await API.get('/departments');

        const formattedDepartments = response.data.map((dept) => ({
            id: dept._id,
            name: dept.name,
            description: dept.description
        }));

        setDepartments(formattedDepartments);
    } catch (error) {
        console.error('Error fetching departments:', error);
        alert('Unable to load departments from database.');
    }
}
async function fetchAttendance(date = attendanceDate) {
    try {
        const response = await API.get('/attendance');

        const selectedAttendance = {};

        response.data
            .filter((record) => record.date === date)
            .forEach((record) => {
                selectedAttendance[record.employeeId] = record.status;
            });

        setAttendance(selectedAttendance);

    } catch (error) {
        console.error('Error fetching attendance:', error);
        alert('Unable to load attendance from database.');
    }
}
async function fetchLeaveRequests() {
    try {
        const response = await API.get('/leaves');

        const formattedLeaves = response.data.map((leave) => ({
            id: leave._id,
            employee: leave.employee,
            type: leave.type,
            from: leave.from,
            to: leave.to,
            reason: leave.reason,
            status: leave.status
        }));

        setLeaveRequests(formattedLeaves);

    } catch (error) {
        console.error('Error fetching leave requests:', error);
        alert('Unable to load leave requests from database.');
    }
}
async function fetchPayroll() {
  try {
    const response = await API.get('/payroll');
    setPayrollRecords(response.data);
  } catch (error) {
    console.error('Error fetching payroll:', error);
  }
}
useEffect(() => {
    if (loggedIn && currentUser) {
  
            fetchEmployees();
        

        if (currentUser.role === 'Admin') {
            fetchDepartments();
        }

        fetchAttendance();
        fetchLeaveRequests();
        fetchPayroll();
    }
}, [loggedIn, currentUser]);

 const [departments, setDepartments] = useState([]);

 const [departmentForm, setDepartmentForm] = useState({
  name: '',
  description: ''
});
useEffect(() => {
    const checkLogin = async () => {
        try {
            const response = await API.get('/auth/me');

            setCurrentUser(response.data.user);
            setLoggedIn(true);

        } catch (error) {
            setCurrentUser(null);
            setLoggedIn(false);
        }
    };

    checkLogin();
}, []);
 const [editingDepartment, setEditingDepartment] = useState(null);
 const [showDepartmentForm, setShowDepartmentForm] = useState(false);

const [attendance, setAttendance] = useState({});
const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().slice(0, 10));
const [attendanceDepartmentFilter, setAttendanceDepartmentFilter] = useState('All');

const [leaveRequests, setLeaveRequests] = useState([]);

const [leaveForm, setLeaveForm] = useState({
  employee: '',
  type: 'Casual Leave',
  from: '',
  to: '',
  reason: ''
});

const [showLeaveForm, setShowLeaveForm] = useState(false);
const [leaveStatusFilter, setLeaveStatusFilter] = useState('All');
const [leaveTypeFilter, setLeaveTypeFilter] = useState('All');
const [payrollRecords, setPayrollRecords] = useState([]);
const [showPayrollForm, setShowPayrollForm] = useState(false);
const [editingPayrollId, setEditingPayrollId] = useState(null);
const [payrollForm, setPayrollForm] = useState({
  employeeId: '', employeeName: '', month: '', basicSalary: '', allowances: '0', deductions: '0', status: 'Pending'
});

  const [form, setForm] = useState({
    name: '',
    email: '',
    department: 'IT',
    designation: ''
  });

  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('All');
  const [designationFilter, setDesignationFilter] = useState('All');
  const [showForm, setShowForm] = useState(false);
  const handleLogout = async () => {
    try {
        await API.post('/auth/logout');

        setLoggedIn(false);
        setCurrentUser(null);
        setLoginEmail('');
        setLoginPassword('');
        setActivePage('Dashboard');

    } catch (error) {
        console.log('Logout error:', error);
        alert('Unable to logout. Please try again.');
    }
};

  // Update form values
  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  }

  // Add or update employee
  async function handleSubmit(e) {
  e.preventDefault();

  try {
    if (editingId) {
      await API.put(`/employees/${editingId}`, form);
      alert('Employee updated successfully!');
      setEditingId(null);

    } else {
      const newEmployee = {
        employeeId: `EMP${String(Date.now()).slice(-5)}`,
        ...form
      };

      await API.post('/employees', newEmployee);
      alert('Employee added successfully!');
    }

    await fetchEmployees();

    setForm({
      name: '',
      email: '',
      department: 'IT',
      designation: ''
    });

    setShowForm(false);

  } catch (error) {
    console.error(error);
    alert('Something went wrong. Please try again.');
  }
}
  // Edit employee
  function handleEdit(employee) {
  setForm({
    name: employee.name,
    email: employee.email,
    department: employee.department,
    designation: employee.designation
  });

  setEditingId(employee.mongoId);
  setShowForm(true);
}

  // Delete employee
  async function handleDelete(id) {
  const confirmDelete = window.confirm(
    'Are you sure you want to delete this employee?'
  );

  if (confirmDelete) {
    try {
      await API.delete(`/employees/${id}`);

      alert('Employee deleted successfully!');

      await fetchEmployees();

    } catch (error) {
      console.error(error);
      alert('Unable to delete employee.');
    }
  }
}
  
function handleDepartmentChange(e) {
  setDepartmentForm({
    ...departmentForm,
    [e.target.name]: e.target.value
  });
}


async function handleDepartmentSubmit(e) {
    e.preventDefault();

    try {
        if (editingDepartment !== null) {
            await API.put(`/departments/${editingDepartment}`, departmentForm);

            alert('Department updated successfully!');
            setEditingDepartment(null);
        } else {
            await API.post('/departments', departmentForm);

            alert('Department added successfully!');
        }

        await fetchDepartments();

        setDepartmentForm({
            name: '',
            description: ''
        });

        setShowDepartmentForm(false);

    } catch (error) {
        console.error('Department Error:', error);
        alert('Unable to save department. Please try again.');
    }
}


function handleDepartmentEdit(dept) {
  setDepartmentForm({
    name: dept.name,
    description: dept.description
  });

  setEditingDepartment(dept.id);
  setShowDepartmentForm(true);
}


async function handleDepartmentDelete(id) {
    const confirmDelete = window.confirm(
        'Are you sure you want to delete this department?'
    );

    if (confirmDelete) {
        try {
            await API.delete(`/departments/${id}`);

            alert('Department deleted successfully!');

            await fetchDepartments();

        } catch (error) {
            console.error('Department Delete Error:', error);
            alert('Unable to delete department.');
        }
    }
}



async function markAttendance(id, status) {
    try {
        // Check whether attendance already exists
        const response = await API.get('/attendance');

        const existingRecord = response.data.find(
            (record) =>
                record.employeeId === id &&
                record.date === attendanceDate
        );

        if (existingRecord) {
            // Update existing attendance
            await API.put(`/attendance/${existingRecord._id}`, {
                employeeId: id,
                status: status,
                date: attendanceDate
            });
        } else {
            // Add new attendance
            await API.post('/attendance', {
                employeeId: id,
                status: status,
                date: attendanceDate
            });
        }

        setAttendance({
            ...attendance,
            [id]: status
        });

        alert('Attendance saved successfully!');

    } catch (error) {
        console.error('Attendance Error:', error);
        alert('Unable to save attendance.');
    }
}

async function markAllPresent() {
  const visibleEmployees = employees.filter((employee) => attendanceDepartmentFilter === 'All' || employee.department === attendanceDepartmentFilter);
  if (!visibleEmployees.length) return;
  try {
    await API.put('/attendance/bulk', { records: visibleEmployees.map((employee) => ({ employeeId: employee.id, date: attendanceDate, status: 'Present' })) });
    await fetchAttendance();
  } catch (error) {
    alert(error.response?.data?.message || 'Unable to mark attendance.');
  }
}


const presentCount = employees.filter(
  (emp) => attendance[emp.id] === 'Present'
).length;

const absentCount = employees.filter(
  (emp) => attendance[emp.id] === 'Absent'
).length;

// Update leave form
function handleLeaveChange(e) {
  setLeaveForm({
    ...leaveForm,
    [e.target.name]: e.target.value
  });
}

// Submit leave request

async function handleLeaveSubmit(e) {
    e.preventDefault();

    if (leaveForm.to < leaveForm.from) {
        alert('The end date must be on or after the start date.');
        return;
    }

    try {
        const newLeave = {
            employee: leaveForm.employee,
            type: leaveForm.type,
            from: leaveForm.from,
            to: leaveForm.to,
            reason: leaveForm.reason,
            status: 'Pending'
        };

        await API.post('/leaves', newLeave);

        alert('Leave request submitted successfully!');

        await fetchLeaveRequests();

        setLeaveForm({
            employee: '',
            type: '',
            from: '',
            to: '',
            reason: ''
        });

        setShowLeaveForm(false);

    } catch (error) {
        console.error('Leave Submission Error:', error);
        alert('Unable to submit leave request.');
    }
}

// Approve or reject leave

async function updateLeaveStatus(id, status) {
    try {
        await API.put(`/leaves/${id}`, {
            status: status
        });

        alert(`Leave request ${status.toLowerCase()} successfully!`);

        await fetchLeaveRequests();

    } catch (error) {
        console.error('Leave Status Error:', error);
        alert('Unable to update leave status.');
    }
}

async function deleteLeave(id) {
  if (!window.confirm('Delete this leave request?')) return;
  try {
    await API.delete(`/leaves/${id}`);
    await fetchLeaveRequests();
  } catch (error) {
    alert(error.response?.data?.message || 'Unable to delete leave request.');
  }
}

function leaveDays(leave) {
  return Math.floor((new Date(`${leave.to}T00:00:00`) - new Date(`${leave.from}T00:00:00`)) / 86400000) + 1;
}


const pendingLeaves = leaveRequests.filter(
  (leave) => leave.status === 'Pending'
).length;

const approvedLeaves = leaveRequests.filter(
  (leave) => leave.status === 'Approved'
).length;

const rejectedLeaves = leaveRequests.filter(
  (leave) => leave.status === 'Rejected'
).length;

const totalPayroll = payrollRecords.reduce((total, record) => total + Number(record.netSalary || 0), 0);
const paidPayroll = payrollRecords.filter((record) => record.status === 'Paid').reduce((total, record) => total + Number(record.netSalary || 0), 0);
const payrollPending = payrollRecords.filter((record) => record.status === 'Pending').length;
const attendanceRate = employees.length ? Math.round((presentCount / employees.length) * 100) : 0;

function handlePayrollChange(e) {
  const { name, value } = e.target;
  if (name === 'employeeId') {
    const employee = employees.find((item) => item.id === value);
    setPayrollForm({ ...payrollForm, employeeId: value, employeeName: employee?.name || '' });
    return;
  }
  setPayrollForm({ ...payrollForm, [name]: value });
}

async function handlePayrollSubmit(e) {
  e.preventDefault();
  try {
    if (editingPayrollId) {
      await API.put(`/payroll/${editingPayrollId}`, payrollForm);
    } else {
      await API.post('/payroll', payrollForm);
    }
    await fetchPayroll();
    setPayrollForm({ employeeId: '', employeeName: '', month: '', basicSalary: '', allowances: '0', deductions: '0', status: 'Pending' });
    setEditingPayrollId(null);
    setShowPayrollForm(false);
  } catch (error) {
    alert(error.response?.data?.message || 'Unable to save payroll record.');
  }
}

function editPayroll(record) {
  setPayrollForm({
    employeeId: record.employeeId, employeeName: record.employeeName, month: record.month,
    basicSalary: record.basicSalary, allowances: record.allowances, deductions: record.deductions, status: record.status
  });
  setEditingPayrollId(record._id);
  setShowPayrollForm(true);
}

async function deletePayroll(id) {
  if (!window.confirm('Delete this payroll record?')) return;
  try {
    await API.delete(`/payroll/${id}`);
    await fetchPayroll();
  } catch (error) {
    alert(error.response?.data?.message || 'Unable to delete payroll record.');
  }
}

  // Search employees
  const filteredEmployees = employees.filter((emp) =>
    `${emp.id} ${emp.name} ${emp.email} ${emp.department} ${emp.designation}`.toLowerCase().includes(search.toLowerCase()) &&
    (departmentFilter === 'All' || emp.department === departmentFilter) &&
    (designationFilter === 'All' || emp.designation === designationFilter)
  );
  const attendanceEmployees = employees.filter((emp) => attendanceDepartmentFilter === 'All' || emp.department === attendanceDepartmentFilter);
  const filteredLeaves = leaveRequests.filter((leave) =>
    (leaveStatusFilter === 'All' || leave.status === leaveStatusFilter) &&
    (leaveTypeFilter === 'All' || leave.type === leaveTypeFilter)
  );

  // Login page
  if (!loggedIn) {
    return (
      <div className="login-container">
        <div className="login-box">

          <div className="login-left">
            <h1>HRMS</h1>
            <h2>Human Resource<br />Management System</h2>
            <p>Manage your workforce efficiently.</p>
            <p>Everything your organization needs in one place.</p>
          </div>

          <div className="login-right">
            <h2>Welcome Back!</h2>
            <p>Login to your account</p>

            <form onSubmit={handleLogin}>
              <label>Email Address</label>
              <input
    type="email"
    placeholder="Enter your email"
    value={loginEmail}
    onChange={(e) => setLoginEmail(e.target.value)}
    required
/>

              <label>Password</label>
              <input
    type="password"
    placeholder="Enter your password"
    value={loginPassword}
    onChange={(e) => setLoginPassword(e.target.value)}
    required
/>
  {loginError && <p style={{ color: 'red' }}>{loginError}</p>}
              
              <button type="submit">Login</button>
            </form>

            <p className="footer-text">
              HRMS © 2026 | All Rights Reserved
            </p>
          </div>

        </div>
      </div>
    );
  }

  const menuItems = currentUser?.role === 'Admin'
    ? [
        'Dashboard',
        'Employees',
        'Departments',
        'Attendance',
        'Leave Requests',
        'Payroll',
        'Analytics'
    ]
    : currentUser?.role === 'Manager'
    ? [
        'Dashboard',
        'Employees',
        'Attendance',
        'Leave Requests',
        'Payroll',
        'Analytics'
    ]
    : [
        'Dashboard',
        'Attendance',
        'Leave Requests',
        'Analytics'
    ];

  return (
    <div className="dashboard-container">

      {/* Sidebar */}
      <aside className="sidebar">
        <h2>HRMS</h2>
        <p className="admin-label">ADMIN PANEL</p>

        {menuItems.map((item) => (
          <button
            key={item}
            className={activePage === item ? 'active-menu' : 'menu-button'}
            onClick={() => {
              setActivePage(item);
              setShowForm(false);
              setEditingId(null);
            }}
          >
            {item}
          </button>
        ))}

        <button
    className="logout-button"
    onClick={handleLogout}
>
    Logout
</button>
      </aside>

      {/* Main Content */}
      <main className="main-content">

        <div className="topbar">
          <div>
            <h1>{activePage}</h1>
            <p>Welcome to Human Resource Management System</p>
          </div>

          <div className="admin-profile">Admin</div>
        </div>

        {/* Dashboard */}
        {currentUser && (
    <div>
        <h3>Welcome, {currentUser.name}!</h3>
        <p>Role: {currentUser.role}</p>
    </div>
)}
        {activePage === 'Dashboard' && (
          <>
            <div className="stats-container">

              <div className="stat-card">
                <h3>Total Employees</h3>
                <h1>{employees.length}</h1>
                <p>Registered employees</p>
              </div>

              <div className="stat-card">
                <h3>Departments</h3>
                <h1>{departments.length}</h1>
                <p>Active departments</p>
              </div>

              <div className="stat-card">
                <h3>Present Today</h3>
                <h1>{presentCount}</h1>
                <p>Employees present</p>
              </div>

              <div className="stat-card">
                <h3>Pending Leaves</h3>
                <h1>{leaveRequests.filter((req) => req.status === 'Pending').length}</h1>
                <p>Requests awaiting approval</p>
              </div>

            </div>

            <div className="employee-section">
              <h2>Recent Employees</h2>

              <table>
                <thead>
                  <tr>
                    <th>Employee ID</th>
                    <th>Name</th>
                    <th>Department</th>
                    <th>Designation</th>
                  </tr>
                </thead>

                <tbody>
                  {employees.slice(-5).map((emp) => (
                    <tr key={emp.id}>
                      <td>{emp.id}</td>
                      <td>{emp.name}</td>
                      <td>{emp.department}</td>
                      <td>{emp.designation}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* Employee Management */}
        {activePage === 'Employees' && ['Admin', 'Manager'].includes(currentUser?.role) && (
          <div className="employee-section">

            <div className="employee-heading">
              <h2>Employee Records</h2>

              <button
                className="add-button"
                onClick={() => {
                  setForm({
                    name: '',
                    email: '',
                    department: 'IT',
                    designation: ''
                  });
                  setEditingId(null);
                  setShowForm(!showForm);
                }}
              >
                {showForm ? 'Close Form' : '+ Add Employee'}
              </button>
            </div>

            {/* Employee Form */}
            {showForm && (
              <form className="employee-form" onSubmit={handleSubmit}>

                <h3>{editingId ? 'Edit Employee' : 'Add New Employee'}</h3>

                <label>Employee Name</label>
                <input
                  type="text"
                  name="name"
                  placeholder="Enter employee name"
                  value={form.name}
                  onChange={handleChange}
                  required
                />

                <label>Email Address</label>
                <input
                  type="email"
                  name="email"
                  placeholder="Enter email"
                  value={form.email}
                  onChange={handleChange}
                  required
                />

                <label>Department</label>
                <select
                  name="department"
                  value={form.department}
                  onChange={handleChange}
                >
                  <option>IT</option>
                  <option>HR</option>
                  <option>Finance</option>
                  <option>Marketing</option>
                </select>

                <label>Designation</label>
                <input
                  type="text"
                  name="designation"
                  placeholder="Enter designation"
                  value={form.designation}
                  onChange={handleChange}
                  required
                />

                <button type="submit" className="save-button">
                  {editingId ? 'Update Employee' : 'Save Employee'}
                </button>

              </form>
            )}

            {/* Search */}
            <input
              className="search-box"
              type="text"
              placeholder="Search by name, ID, email or department..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <div className="filter-row">
              <select value={departmentFilter} onChange={(e) => setDepartmentFilter(e.target.value)}><option value="All">All departments</option>{[...new Set(employees.map((emp) => emp.department))].map((department) => <option key={department}>{department}</option>)}</select>
              <select value={designationFilter} onChange={(e) => setDesignationFilter(e.target.value)}><option value="All">All designations</option>{[...new Set(employees.map((emp) => emp.designation))].map((designation) => <option key={designation}>{designation}</option>)}</select>
              <button className="clear-filter-button" onClick={() => { setSearch(''); setDepartmentFilter('All'); setDesignationFilter('All'); }}>Clear filters</button>
            </div>

            {/* Employee Table */}
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Department</th>
                  <th>Designation</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredEmployees.map((emp) => (
                  <tr key={emp.id}>
                    <td>{emp.id}</td>
                    <td>{emp.name}</td>
                    <td>{emp.email}</td>
                    <td>{emp.department}</td>
                    <td>{emp.designation}</td>
                    <td>
                      <button
                        className="edit-button"
                        onClick={() => handleEdit(emp)}
                      >
                        Edit
                      </button>

                      <button
                        className="delete-button"
                        onClick={() => handleDelete(emp.mongoId)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredEmployees.length === 0 && (
                  <tr>
                    <td colSpan="6">No employees found.</td>
                  </tr>
                )}
              </tbody>
            </table>

          </div>
        )}
        
{/* Department Management */}
{activePage === 'Departments' && currentUser?.role === 'Admin' && (
  <div className="employee-section">

    <div className="employee-heading">
      <h2>Department Records</h2>

      <button
        className="add-button"
        onClick={() => {
          setDepartmentForm({
            name: '',
            description: ''
          });
          setEditingDepartment(null);
          setShowDepartmentForm(!showDepartmentForm);
        }}
      >
        {showDepartmentForm ? 'Close Form' : '+ Add Department'}
      </button>
    </div>

    {/* Department Form */}
    {showDepartmentForm && (
      <form
        className="employee-form"
        onSubmit={handleDepartmentSubmit}
      >
        <h3>
          {editingDepartment !== null
            ? 'Edit Department'
            : 'Add New Department'}
        </h3>

        <label>Department Name</label>
        <input
          type="text"
          name="name"
          placeholder="Enter department name"
          value={departmentForm.name}
          onChange={handleDepartmentChange}
          required
        />

        <label>Description</label>
        <input
          type="text"
          name="description"
          placeholder="Enter department description"
          value={departmentForm.description}
          onChange={handleDepartmentChange}
          required
        />

        <button type="submit" className="save-button">
          {editingDepartment !== null
            ? 'Update Department'
            : 'Save Department'}
        </button>
      </form>
    )}

    {/* Department Table */}
    <table>
      <thead>
        <tr>
          <th>ID</th>
          <th>Department Name</th>
          <th>Description</th>
          <th>Actions</th>
        </tr>
      </thead>

      <tbody>
        {departments.map((dept) => (
          <tr key={dept.id}>
            <td>{dept.id}</td>
            <td>{dept.name}</td>
            <td>{dept.description}</td>
            <td>
              <button
                className="edit-button"
                onClick={() => handleDepartmentEdit(dept)}
              >
                Edit
              </button>

              <button
                className="delete-button"
                onClick={() => handleDepartmentDelete(dept.id)}
              >
                Delete
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>

  </div>
)}
 
{/* Attendance Management */}
{activePage === 'Attendance' && (
  <div className="employee-section">

    <h2>Attendance Management</h2>
    <div className="filter-row attendance-controls">
      <input type="date" value={attendanceDate} onChange={(e) => { setAttendanceDate(e.target.value); fetchAttendance(e.target.value); }} />
      <select value={attendanceDepartmentFilter} onChange={(e) => setAttendanceDepartmentFilter(e.target.value)}><option value="All">All departments</option>{[...new Set(employees.map((employee) => employee.department))].map((department) => <option key={department}>{department}</option>)}</select>
      {['Admin', 'Manager'].includes(currentUser?.role) && <button className="add-button" onClick={markAllPresent}>Mark all visible Present</button>}
    </div>

    <div className="attendance-summary">

      <div className="stat-card">
        <h3>Total Employees</h3>
        <h1>{employees.length}</h1>
      </div>

      <div className="stat-card">
        <h3>Present</h3>
        <h1>{presentCount}</h1>
      </div>

      <div className="stat-card">
        <h3>Absent</h3>
        <h1>{absentCount}</h1>
      </div>

    </div>

    <h3 className="attendance-heading">
      Employee Attendance Records
    </h3>

    <table>
      <thead>
        <tr>
          <th>Employee ID</th>
          <th>Name</th>
          <th>Department</th>
          <th>Status</th>
          <th>Mark Attendance</th>
        </tr>
      </thead>

      <tbody>
        {attendanceEmployees.map((emp) => (
          <tr key={emp.id}>

            <td>{emp.id}</td>
            <td>{emp.name}</td>
            <td>{emp.department}</td>

            <td>
              <span className={
                attendance[emp.id] === 'Present'
                  ? 'present-status'
                  : attendance[emp.id] === 'Absent'
                    ? 'absent-status'
                    : ''
              }>
                {attendance[emp.id] || 'Not Marked'}
              </span>
            </td>

            <td>{['Admin', 'Manager'].includes(currentUser?.role) ? <>
              <button
                className="present-button"
                onClick={() => markAttendance(emp.id, 'Present')}
              >
                Present
              </button>

              <button
                className="absent-button"
                onClick={() => markAttendance(emp.id, 'Absent')}
              >
                Absent
              </button>
              </> : <span>View only</span>}</td>

          </tr>
        ))}
      </tbody>
    </table>

  </div>
)}

{/* Leave Management */}
{activePage === 'Leave Requests' && (
  <div className="employee-section">

    <div className="employee-heading">
      <h2>Leave Management</h2>

      <button
        className="add-button"
        onClick={() => setShowLeaveForm(!showLeaveForm)}
      >
        {showLeaveForm ? 'Close Form' : '+ Apply for Leave'}
      </button>
    </div>

    <div className="filter-row">
      <select value={leaveStatusFilter} onChange={(e) => setLeaveStatusFilter(e.target.value)}><option value="All">All statuses</option><option>Pending</option><option>Approved</option><option>Rejected</option></select>
      <select value={leaveTypeFilter} onChange={(e) => setLeaveTypeFilter(e.target.value)}><option value="All">All leave types</option>{[...new Set(leaveRequests.map((leave) => leave.type))].map((type) => <option key={type}>{type}</option>)}</select>
    </div>

    {/* Leave Summary */}
    <div className="attendance-summary">

      <div className="stat-card">
        <h3>Pending Requests</h3>
        <h1>{pendingLeaves}</h1>
      </div>

      <div className="stat-card">
        <h3>Approved Requests</h3>
        <h1>{approvedLeaves}</h1>
      </div>

      <div className="stat-card">
        <h3>Rejected Requests</h3>
        <h1>{rejectedLeaves}</h1>
      </div>

    </div>

    {/* Apply Leave Form */}
    {showLeaveForm && (
      <form
        className="employee-form"
        onSubmit={handleLeaveSubmit}
      >

        <h3>Apply for Leave</h3>

        <label>Employee Name</label>
        <select
          name="employee"
          value={leaveForm.employee}
          onChange={handleLeaveChange}
          required
        >
          <option value="">Select Employee</option>

          {employees.map((emp) => (
            <option key={emp.id} value={emp.name}>
              {emp.name}
            </option>
          ))}
        </select>

        <label>Leave Type</label>
        <select
          name="type"
          value={leaveForm.type}
          onChange={handleLeaveChange}
        >
          <option>Casual Leave</option>
          <option>Sick Leave</option>
          <option>Emergency Leave</option>
        </select>

        <label>From Date</label>
        <input
          type="date"
          name="from"
          value={leaveForm.from}
          onChange={handleLeaveChange}
          required
        />

        <label>To Date</label>
        <input
          type="date"
          name="to"
          value={leaveForm.to}
          onChange={handleLeaveChange}
          min={leaveForm.from || undefined}
          required
        />

        <label>Reason</label>
        <input
          type="text"
          name="reason"
          placeholder="Enter reason for leave"
          value={leaveForm.reason}
          onChange={handleLeaveChange}
          required
        />

        <button type="submit" className="save-button">
          Submit Request
        </button>

      </form>
    )}

    {/* Leave Request Table */}
    <h3 className="attendance-heading">
      Leave Requests
    </h3>

    <table>
      <thead>
        <tr>
          <th>Employee</th>
          <th>Leave Type</th>
          <th>From</th>
          <th>To</th>
          <th>Days</th>
          <th>Reason</th>
          <th>Status</th>
          <th>Actions</th>
        </tr>
      </thead>

      <tbody>
        {filteredLeaves.map((leave) => (
          <tr key={leave.id}>

            <td>{leave.employee}</td>
            <td>{leave.type}</td>
            <td>{leave.from}</td>
            <td>{leave.to}</td>
            <td>{leaveDays(leave)}</td>
            <td>{leave.reason}</td>

            <td>
              <span className={
                leave.status === 'Approved'
                  ? 'present-status'
                  : leave.status === 'Rejected'
                    ? 'absent-status'
                    : 'pending-status'
              }>
                {leave.status}
              </span>
            </td>

            <td>
              {leave.status === 'Pending' ? (
                <>
                  <button
                    className="present-button"
                    onClick={() => updateLeaveStatus(
                      leave.id, 'Approved'
                    )}
                  >
                    Approve
                  </button>

                  <button
                    className="absent-button"
                    onClick={() => updateLeaveStatus(
                      leave.id, 'Rejected'
                    )}
                  >
                    Reject
                  </button>
                </>
              ) : (
                <span>Processed</span>
              )}
              {currentUser?.role === 'Admin' && <button className="delete-button" onClick={() => deleteLeave(leave.id)}>Delete</button>}
            </td>

          </tr>
        ))}

        {filteredLeaves.length === 0 && (
          <tr>
            <td colSpan="8">No leave requests found.</td>
          </tr>
        )}
      </tbody>
    </table>

  </div>
)}

{/* Payroll Management */}
{activePage === 'Payroll' && ['Admin', 'Manager'].includes(currentUser?.role) && (
  <div className="employee-section">
    <div className="employee-heading">
      <h2>Payroll Management</h2>
      <button className="add-button" onClick={() => {
        setEditingPayrollId(null);
        setPayrollForm({ employeeId: '', employeeName: '', month: '', basicSalary: '', allowances: '0', deductions: '0', status: 'Pending' });
        setShowPayrollForm(!showPayrollForm);
      }}>{showPayrollForm ? 'Close Form' : '+ Create Payroll'}</button>
    </div>

    <div className="attendance-summary">
      <div className="stat-card"><h3>Total Payroll</h3><h1>₹{totalPayroll.toLocaleString()}</h1></div>
      <div className="stat-card"><h3>Paid Amount</h3><h1>₹{paidPayroll.toLocaleString()}</h1></div>
      <div className="stat-card"><h3>Pending Records</h3><h1>{payrollPending}</h1></div>
    </div>

    {showPayrollForm && (
      <form className="employee-form" onSubmit={handlePayrollSubmit}>
        <h3>{editingPayrollId ? 'Edit Payroll' : 'Create Payroll'}</h3>
        <label>Employee</label>
        <select name="employeeId" value={payrollForm.employeeId} onChange={handlePayrollChange} required>
          <option value="">Select Employee</option>
          {employees.map((employee) => <option key={employee.id} value={employee.id}>{employee.name} ({employee.id})</option>)}
        </select>
        <label>Month</label><input type="month" name="month" value={payrollForm.month} onChange={handlePayrollChange} required />
        <label>Basic Salary</label><input type="number" min="0" name="basicSalary" value={payrollForm.basicSalary} onChange={handlePayrollChange} required />
        <label>Allowances</label><input type="number" min="0" name="allowances" value={payrollForm.allowances} onChange={handlePayrollChange} required />
        <label>Deductions</label><input type="number" min="0" name="deductions" value={payrollForm.deductions} onChange={handlePayrollChange} required />
        <label>Payment Status</label><select name="status" value={payrollForm.status} onChange={handlePayrollChange}><option>Pending</option><option>Paid</option></select>
        <p className="payroll-preview">Net salary: ₹{Math.max(0, Number(payrollForm.basicSalary || 0) + Number(payrollForm.allowances || 0) - Number(payrollForm.deductions || 0)).toLocaleString()}</p>
        <button type="submit" className="save-button">{editingPayrollId ? 'Update Payroll' : 'Save Payroll'}</button>
      </form>
    )}

    <table><thead><tr><th>Employee</th><th>Month</th><th>Basic</th><th>Allowances</th><th>Deductions</th><th>Net Salary</th><th>Status</th><th>Actions</th></tr></thead>
      <tbody>{payrollRecords.map((record) => <tr key={record._id}><td>{record.employeeName}</td><td>{record.month}</td><td>₹{Number(record.basicSalary).toLocaleString()}</td><td>₹{Number(record.allowances).toLocaleString()}</td><td>₹{Number(record.deductions).toLocaleString()}</td><td>₹{Number(record.netSalary).toLocaleString()}</td><td><span className={record.status === 'Paid' ? 'present-status' : 'pending-status'}>{record.status}</span></td><td><button className="edit-button" onClick={() => editPayroll(record)}>Edit</button><button className="delete-button" onClick={() => deletePayroll(record._id)}>Delete</button></td></tr>)}
      {payrollRecords.length === 0 && <tr><td colSpan="8">No payroll records found.</td></tr>}</tbody></table>
  </div>
)}

{/* Simple Analytics */}
{activePage === 'Analytics' && (
  <div className="employee-section">
    <h2>Simple Workforce Analytics</h2>
    <div className="stats-container">
      <div className="stat-card"><h3>Attendance Rate Today</h3><h1>{attendanceRate}%</h1><p>{presentCount} of {employees.length} employees present</p></div>
      <div className="stat-card"><h3>Leave Approval Rate</h3><h1>{leaveRequests.length ? Math.round((approvedLeaves / leaveRequests.length) * 100) : 0}%</h1><p>{approvedLeaves} approved requests</p></div>
      <div className="stat-card"><h3>Total Payroll</h3><h1>₹{totalPayroll.toLocaleString()}</h1><p>Across {payrollRecords.length} records</p></div>
      <div className="stat-card"><h3>Pending Payments</h3><h1>{payrollPending}</h1><p>Payroll records awaiting payment</p></div>
    </div>
    <h3 className="attendance-heading">Department Distribution</h3>
    <table><thead><tr><th>Department</th><th>Employees</th><th>Share</th></tr></thead><tbody>
      {[...new Set(employees.map((employee) => employee.department))].map((department) => {
        const count = employees.filter((employee) => employee.department === department).length;
        return <tr key={department}><td>{department}</td><td>{count}</td><td>{employees.length ? Math.round((count / employees.length) * 100) : 0}%</td></tr>;
      })}
      {employees.length === 0 && <tr><td colSpan="3">No employee data available.</td></tr>}
    </tbody></table>
  </div>
)}

        {/* Other modules */}
        {!['Dashboard', 'Employees', 'Departments','Attendance','Leave Requests', 'Payroll', 'Analytics'].includes(activePage) && (
          <div className="placeholder-section">
            <h2>{activePage}</h2>
            <p>This module will be developed in our upcoming steps.</p>
          </div>
        )}

      </main>
    </div>
  );
}

export default App;
