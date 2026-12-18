const User = require('../models/User');
const PGProperty = require('../models/PGProperty');
const Employee = require('../models/Employee');
const Resident = require('../models/Resident');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../middleware/authMiddleware');

const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role, pgId: user.pgId },
    JWT_SECRET,
    { expiresIn: '30d' }
  );
};

// @desc    Register PG Owner and initial PG Property
// @route   POST /api/auth/register-owner
exports.registerOwner = async (req, res) => {
  try {
    const { pgName, ownerName, email, mobile, password, pgAddress, city } = req.body;

    if (!pgName || !ownerName || !email || !mobile || !password) {
      return res.status(400).json({ message: 'All required fields must be provided.' });
    }

    const existingUser = await User.findOne({ mobile });
    if (existingUser) {
      return res.status(400).json({ message: 'A user with this mobile number already exists.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create Property
    const property = new PGProperty({
      name: pgName,
      ownerName,
      email,
      mobile,
      address: pgAddress || 'Main Street, Bengaluru',
      city: city || 'Bengaluru'
    });
    await property.save();

    // Create Owner User
    const owner = new User({
      name: ownerName,
      email,
      mobile,
      password: hashedPassword,
      role: 'owner',
      pgId: property._id
    });
    await owner.save();

    // Link owner to property
    property.ownerId = owner._id;
    await property.save();

    const token = generateToken(owner);

    return res.status(201).json({
      message: 'PG Owner registered successfully!',
      token,
      user: {
        id: owner._id,
        name: owner.name,
        email: owner.email,
        mobile: owner.mobile,
        role: owner.role,
        pgId: property._id,
        pgName: property.name
      }
    });
  } catch (err) {
    console.error('Register owner error:', err);
    return res.status(500).json({ message: 'Failed to register owner.', error: err.message });
  }
};

// @desc    Universal Login (Owner, Employee, Resident, Admin)
// @route   POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { identifier, password, roleHint } = req.body;

    if (!identifier || !password) {
      return res.status(400).json({ message: 'Please provide mobile/email and password.' });
    }

    // Find by mobile or email
    const query = {
      $or: [
        { mobile: identifier.trim() },
        { email: identifier.trim().toLowerCase() }
      ]
    };

    let user = await User.findOne(query);

    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials. User not found.' });
    }

    // Verify password
    let isMatch = false;
    if (user.password.startsWith('$2a$') || user.password.startsWith('$2b$')) {
      isMatch = await bcrypt.compare(password, user.password);
    } else {
      isMatch = (user.password === password);
    }

    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid mobile/email or password.' });
    }

    const token = generateToken(user);
    const property = user.pgId ? await PGProperty.findById(user.pgId) : null;
    let residentDetails = null;
    let employeeDetails = null;

    if (user.role === 'resident' && user.residentId) {
      residentDetails = await Resident.findById(user.residentId);
    } else if (['manager', 'food_manager', 'accountant', 'security', 'maintenance'].includes(user.role)) {
      employeeDetails = await Employee.findOne({ userId: user._id });
    }

    return res.json({
      message: 'Login successful!',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        role: user.role,
        pgId: user.pgId,
        pgName: property ? property.name : 'PG Pro',
        property,
        residentDetails,
        employeeDetails
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ message: 'Login failed.', error: err.message });
  }
};

// @desc    Get Current Logged in User Profile
// @route   GET /api/auth/me
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    const property = user.pgId ? await PGProperty.findById(user.pgId) : null;
    let residentDetails = null;
    let employeeDetails = null;

    if (user.role === 'resident') {
      residentDetails = await Resident.findOne({ mobile: user.mobile, pgId: user.pgId });
    } else if (user.role !== 'owner' && user.role !== 'admin') {
      employeeDetails = await Employee.findOne({ mobile: user.mobile, pgId: user.pgId });
    }

    res.json({
      user,
      property,
      residentDetails,
      employeeDetails
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch user profile.', error: err.message });
  }
};

