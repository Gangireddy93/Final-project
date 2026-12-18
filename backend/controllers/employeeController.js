const Employee = require('../models/Employee');
const User = require('../models/User');
const Expense = require('../models/Expense');
const bcrypt = require('bcryptjs');

// Default permission presets by role
const getPermissionsForRole = (role) => {
  switch (role) {
    case 'Manager':
      return ['residents_manage', 'rooms_manage', 'attendance_mark', 'complaints_view', 'notices_manage'];
    case 'Food Manager':
      return ['weekly_menu_manage', 'daily_food_manage', 'food_attendance_view', 'stock_manage'];
    case 'Accountant':
      return ['payments_record', 'expenses_record', 'reports_view'];
    case 'Security':
      return ['resident_attendance_mark', 'visitors_log', 'gate_curfew_check'];
    case 'Maintenance Staff':
      return ['complaints_view', 'complaints_update'];
    default:
      return ['attendance_mark'];
  }
};

// Map role string to User model role enum
const mapRoleToUserRole = (role) => {
  switch (role) {
    case 'Manager': return 'manager';
    case 'Food Manager': return 'food_manager';
    case 'Accountant': return 'accountant';
    case 'Security': return 'security';
    case 'Maintenance Staff': return 'maintenance';
    default: return 'manager';
  }
};

// @desc    Get All Employees
// @route   GET /api/employees
exports.getEmployees = async (req, res) => {
  try {
    const pgId = req.pgId;
    const employees = await Employee.find({ pgId }).sort({ role: 1, name: 1 });
    res.json({ employees });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch employees.', error: err.message });
  }
};

// @desc    Create Employee and User Account
// @route   POST /api/employees
exports.addEmployee = async (req, res) => {
  try {
    const pgId = req.pgId;
    const { name, mobile, email, role, salary, password, permissions } = req.body;

    if (!name || !mobile || !role) {
      return res.status(400).json({ message: 'Name, mobile and role are required.' });
    }

    const assignedPermissions = permissions && permissions.length > 0 ? permissions : getPermissionsForRole(role);
    const userRole = mapRoleToUserRole(role);

    // Create user login account for employee
    const rawPass = password || (mobile.slice(-4) + '123');
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(rawPass, salt);

    let user = await User.findOne({ mobile });
    if (!user) {
      user = new User({
        pgId,
        name,
        email: email || `${mobile}@pgstaff.local`,
        mobile,
        password: hashedPassword,
        role: userRole,
        employeeDetails: {
          roleTitle: role,
          salary: Number(salary) || 12000,
          permissions: assignedPermissions,
          active: true
        }
      });
      await user.save();
    } else {
      user.role = userRole;
      user.pgId = pgId;
      user.employeeDetails = {
        roleTitle: role,
        salary: Number(salary) || 12000,
        permissions: assignedPermissions,
        active: true
      };
      await user.save();
    }

    const employee = new Employee({
      pgId,
      userId: user._id,
      name,
      mobile,
      email: email || '',
      role,
      salary: Number(salary) || 12000,
      status: 'Active',
      permissions: assignedPermissions
    });

    await employee.save();

    res.status(201).json({
      message: 'Employee created successfully!',
      employee,
      temporaryPassword: rawPass
    });
  } catch (err) {
    console.error('Add employee error:', err);
    res.status(500).json({ message: 'Failed to add employee.', error: err.message });
  }
};

// @desc    Update Employee
// @route   PUT /api/employees/:id
exports.updateEmployee = async (req, res) => {
  try {
    const pgId = req.pgId;
    const { name, mobile, email, role, salary, status, permissions } = req.body;

    const employee = await Employee.findOne({ _id: req.params.id, pgId });
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found.' });
    }

    if (name) employee.name = name;
    if (mobile) employee.mobile = mobile;
    if (email !== undefined) employee.email = email;
    if (salary !== undefined) employee.salary = Number(salary);
    if (status) employee.status = status;
    if (permissions) employee.permissions = permissions;

    if (role && role !== employee.role) {
      employee.role = role;
      if (!permissions) {
        employee.permissions = getPermissionsForRole(role);
      }
      if (employee.userId) {
        await User.findByIdAndUpdate(employee.userId, {
          role: mapRoleToUserRole(role),
          'employeeDetails.roleTitle': role
        });
      }
    }

    await employee.save();
    res.json({ message: 'Employee updated successfully!', employee });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update employee.', error: err.message });
  }
};

// @desc    Record Employee Salary Payment (Adds to Expense automatically!)
// @route   POST /api/employees/:id/pay-salary
exports.paySalary = async (req, res) => {
  try {
    const pgId = req.pgId;
    const employee = await Employee.findOne({ _id: req.params.id, pgId });
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found.' });
    }

    const { amount, month, paymentMethod } = req.body;
    const salaryAmount = Number(amount) || employee.salary;
    const payMonth = month || 'November 2026';

    employee.salaryPaidForCurrentMonth = true;
    employee.lastSalaryPaymentDate = new Date();
    await employee.save();

    // Record as financial expense
    const expense = new Expense({
      pgId,
      category: 'Employee Salary',
      title: `Salary Payment - ${employee.name} (${employee.role} - ${payMonth})`,
      amount: salaryAmount,
      date: new Date(),
      paymentMethod: paymentMethod || 'Bank Transfer',
      paidTo: employee.name,
      notes: `Salary recorded for ${payMonth}`
    });
    await expense.save();

    res.json({
      message: `Salary of ₹${salaryAmount.toLocaleString('en-IN')} paid to ${employee.name} and logged in Expenses!`,
      employee,
      expense
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to record salary payment.', error: err.message });
  }
};

// @desc    Delete Employee
// @route   DELETE /api/employees/:id
exports.deleteEmployee = async (req, res) => {
  try {
    const pgId = req.pgId;
    const employee = await Employee.findOne({ _id: req.params.id, pgId });
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found.' });
    }

    if (employee.userId) {
      await User.findByIdAndDelete(employee.userId);
    }
    await Employee.deleteOne({ _id: employee._id });

    res.json({ message: `Employee ${employee.name} deleted successfully.` });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete employee.', error: err.message });
  }
};

