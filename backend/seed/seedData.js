const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const User = require('../models/User');
const PGProperty = require('../models/PGProperty');
const Room = require('../models/Room');
const Resident = require('../models/Resident');
const WeeklyMenu = require('../models/WeeklyMenu');
const DailyFoodItem = require('../models/DailyFoodItem');
const Attendance = require('../models/Attendance');
const Employee = require('../models/Employee');
const WiFi = require('../models/WiFi');
const Payment = require('../models/Payment');
const Expense = require('../models/Expense');
const Complaint = require('../models/Complaint');
const FoodStock = require('../models/FoodStock');
const Notice = require('../models/Notice');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/pg_management_pro';

async function seedDatabase() {
  try {
    console.log('🌱 Connecting to MongoDB for seeding...');
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB.');

    // Clear existing data
    await User.deleteMany({});
    await PGProperty.deleteMany({});
    await Room.deleteMany({});
    await Resident.deleteMany({});
    await WeeklyMenu.deleteMany({});
    await DailyFoodItem.deleteMany({});
    await Attendance.deleteMany({});
    await Employee.deleteMany({});
    await WiFi.deleteMany({});
    await Payment.deleteMany({});
    await Expense.deleteMany({});
    await Complaint.deleteMany({});
    await FoodStock.deleteMany({});
    await Notice.deleteMany({});

    console.log('Existing collections cleared.');

    // 1. Create PG Property
    const property = new PGProperty({
      name: 'Sri Lakshmi PG & Luxury Hostels',
      ownerName: 'Gangireddy',
      email: 'owner@gmail.com',
      mobile: '9876543210',
      address: 'Plot 42, Marathahalli Outer Ring Road, near Tech Park',
      city: 'Bengaluru',
      gateCurfew: '10:30 PM',
      defaultRent: 7000,
      defaultDeposit: 5000,
      active: true
    });
    await property.save();
    const pgId = property._id;

    // Password hashing helper
    const hash = async (pwd) => await bcrypt.hash(pwd, 10);

    // 2. Create Owner User
    const ownerUser = new User({
      pgId,
      name: 'Gangireddy',
      email: 'owner@gmail.com',
      mobile: '9876543210',
      password: await hash('password123'),
      role: 'owner',
      status: 'Active'
    });
    await ownerUser.save();
    property.ownerId = ownerUser._id;
    await property.save();

    // 3. Create Super Admin User
    const adminUser = new User({
      pgId,
      name: 'Administrator',
      email: 'admin@pgpro.com',
      mobile: '9999999999',
      password: await hash('admin123'),
      role: 'admin',
      status: 'Active'
    });
    await adminUser.save();

    // 4. Create Employees & Staff Users
    const employeeData = [
      { name: 'Ramesh Kumar', role: 'Manager', mobile: '9876543220', email: 'ramesh@pgpro.com', salary: 15000, pass: 'manager123' },
      { name: 'Suresh Gowda', role: 'Food Manager', mobile: '9876543221', email: 'suresh@pgpro.com', salary: 12000, pass: 'cook123' },
      { name: 'Kumar Swami', role: 'Security', mobile: '9876543222', email: 'kumar@pgpro.com', salary: 10000, pass: 'security123' },
      { name: 'Ravi Teja', role: 'Maintenance Staff', mobile: '9876543223', email: 'ravi@pgpro.com', salary: 8000, pass: 'clean123' },
      { name: 'Priya Sharma', role: 'Accountant', mobile: '9876543224', email: 'priya@pgpro.com', salary: 14000, pass: 'account123' }
    ];

    const roleMap = {
      Manager: 'manager',
      'Food Manager': 'food_manager',
      Security: 'security',
      'Maintenance Staff': 'maintenance',
      Accountant: 'accountant'
    };

    for (const emp of employeeData) {
      const user = new User({
        pgId,
        name: emp.name,
        email: emp.email,
        mobile: emp.mobile,
        password: await hash(emp.pass),
        role: roleMap[emp.role],
        employeeDetails: {
          roleTitle: emp.role,
          salary: emp.salary,
          permissions: ['all_role_permissions'],
          active: true
        }
      });
      await user.save();

      const employee = new Employee({
        pgId,
        userId: user._id,
        name: emp.name,
        mobile: emp.mobile,
        email: emp.email,
        role: emp.role,
        salary: emp.salary,
        status: 'Active',
        salaryPaidForCurrentMonth: true,
        lastSalaryPaymentDate: new Date('2026-11-01')
      });
      await employee.save();
    }

    // 5. Create Rooms Matrix (Total 50 beds capacity)
    const roomConfigs = [
      { roomNumber: '101', floor: 1, capacity: 4, occupiedBeds: 4, availableBeds: 0, status: 'full', type: 'AC', rent: 7500 },
      { roomNumber: '102', floor: 1, capacity: 4, occupiedBeds: 3, availableBeds: 1, status: 'partially_occupied', type: 'AC', rent: 7500 },
      { roomNumber: '103', floor: 1, capacity: 3, occupiedBeds: 2, availableBeds: 1, status: 'partially_occupied', type: 'Non-AC', rent: 7000 },
      { roomNumber: '104', floor: 1, capacity: 4, occupiedBeds: 0, availableBeds: 4, status: 'available', type: 'Non-AC', rent: 6500 },
      { roomNumber: '201', floor: 2, capacity: 4, occupiedBeds: 4, availableBeds: 0, status: 'full', type: 'AC', rent: 7500 },
      { roomNumber: '202', floor: 2, capacity: 4, occupiedBeds: 3, availableBeds: 1, status: 'partially_occupied', type: 'AC', rent: 7500 },
      { roomNumber: '203', floor: 2, capacity: 2, occupiedBeds: 0, availableBeds: 2, status: 'maintenance', type: 'Non-AC', rent: 7000 },
      { roomNumber: '204', floor: 2, capacity: 4, occupiedBeds: 4, availableBeds: 0, status: 'full', type: 'Non-AC', rent: 6500 },
      { roomNumber: '301', floor: 3, capacity: 4, occupiedBeds: 4, availableBeds: 0, status: 'full', type: 'AC', rent: 7500 },
      { roomNumber: '302', floor: 3, capacity: 4, occupiedBeds: 4, availableBeds: 0, status: 'full', type: 'AC', rent: 7500 },
      { roomNumber: '303', floor: 3, capacity: 4, occupiedBeds: 4, availableBeds: 0, status: 'full', type: 'Non-AC', rent: 6500 },
      { roomNumber: '304', floor: 3, capacity: 4, occupiedBeds: 4, availableBeds: 0, status: 'full', type: 'Non-AC', rent: 6500 },
      { roomNumber: '401', floor: 4, capacity: 4, occupiedBeds: 3, availableBeds: 1, status: 'partially_occupied', type: 'Non-AC', rent: 6500 },
      { roomNumber: '402', floor: 4, capacity: 1, occupiedBeds: 1, availableBeds: 0, status: 'full', type: 'AC', rent: 9000 }
    ];

    const savedRooms = [];
    for (const conf of roomConfigs) {
      const beds = [];
      for (let i = 1; i <= conf.capacity; i++) {
        const isOccupied = i <= conf.occupiedBeds;
        beds.push({
          bedLabel: `Bed ${i}`,
          status: isOccupied ? 'occupied' : (conf.status === 'maintenance' ? 'maintenance' : 'available'),
          residentId: null,
          residentName: ''
        });
      }

      const r = new Room({
        pgId,
        roomNumber: conf.roomNumber,
        floor: conf.floor,
        capacity: conf.capacity,
        occupiedBeds: conf.occupiedBeds,
        availableBeds: conf.availableBeds,
        monthlyRentPerBed: conf.rent,
        type: conf.type,
        washroom: 'Attached',
        status: conf.status,
        beds
      });
      await r.save();
      savedRooms.push(r);
    }

    // 6. Create Residents (40 Active Residents)
    const residentNames = [
      'Rahul Sharma', 'Kiran Patel', 'Manasa Reddy', 'Anil Verma', 'Sneha Rao',
      'Arjun Das', 'Pooja Hegde', 'Karthik Raja', 'Divya Nair', 'Vikram Singh',
      'Rohit Gupta', 'Ananya Roy', 'Varun Iyer', 'Megha Joshi', 'Naveen Kumar',
      'Siddharth Jain', 'Deepika Sen', 'Harish Babu', 'Pavithra M', 'Gautam Sen',
      'Abhishek Rao', 'Shweta K', 'Kishore G', 'Lavanya S', 'Rajesh K',
      'Sandhya V', 'Venkatesh P', 'Archana B', 'Manoj T', 'Ritu M',
      'Chaitanya N', 'Sunita R', 'Mahesh D', 'Jyothi K', 'Pradeep S',
      'Bhavana C', 'Sanjay V', 'Keerthi P', 'Vinay Kumar', 'Swathi G'
    ];

    const savedResidents = [];
    let roomIdx = 0;
    let bedCounter = 1;

    for (let i = 0; i < residentNames.length; i++) {
      const name = residentNames[i];
      const mobile = `9876543${String(i + 10).padStart(3, '0')}`;
      const email = `${name.toLowerCase().replace(' ', '.')}@gmail.com`;

      // Assign to room that has occupied quota
      while (savedRooms[roomIdx] && bedCounter > savedRooms[roomIdx].occupiedBeds) {
        roomIdx++;
        bedCounter = 1;
      }
      const targetRoom = savedRooms[roomIdx] || savedRooms[0];
      const bedLabel = `Bed ${bedCounter}`;
      bedCounter++;

      const isPaid = i !== 2 && i !== 6 && i !== 14; // 3 residents pending rent
      const paymentStatus = isPaid ? 'Paid' : 'Pending';

      const residentUser = new User({
        pgId,
        name,
        email,
        mobile,
        password: await hash('resident123'),
        role: 'resident',
        status: 'Active'
      });
      await residentUser.save();

      const resident = new Resident({
        pgId,
        userId: residentUser._id,
        name,
        mobile,
        email,
        age: 22 + (i % 6),
        gender: i % 4 === 2 ? 'Female' : 'Male',
        roomId: targetRoom._id,
        roomNumber: targetRoom.roomNumber,
        bedLabel,
        joiningDate: new Date('2026-11-01'),
        monthlyRent: targetRoom.monthlyRentPerBed,
        deposit: 5000,
        status: 'Active',
        paymentStatus,
        foodPreference: i % 3 === 0 ? 'Veg' : 'Non-Veg',
        emergencyContact: {
          name: 'Parent / Guardian',
          phone: '9848022338',
          relation: 'Parent'
        }
      });
      await resident.save();

      residentUser.residentId = resident._id;
      await residentUser.save();

      savedResidents.push(resident);
    }

    // 7. Create Weekly Menu (Monday to Sunday)
    const weeklyMenu = new WeeklyMenu({
      pgId,
      weekNumber: 'Current',
      isPublished: true,
      publishedAt: new Date(),
      days: [
        {
          day: 'Monday',
          breakfast: 'Idly, Sambar, Coconut Chutney & Tea/Coffee',
          breakfastTiming: '07:30 AM - 09:30 AM',
          lunch: 'Steamed Rice, Toor Dal, Mixed Veg Curry, Rasam & Curd',
          lunchTiming: '12:30 PM - 02:30 PM',
          dinner: 'Phulka Chapati, Paneer Capsicum Curry, Rice & Dal',
          dinnerTiming: '07:30 PM - 10:00 PM',
          specialNote: 'Warm milk available after 09:30 PM'
        },
        {
          day: 'Tuesday',
          breakfast: 'Crispy Dosa, Allam Chutney, Sambar & Tea',
          breakfastTiming: '07:30 AM - 09:30 AM',
          lunch: 'Steamed Rice, Drumstick Sambar, Potato Fry & Curd',
          lunchTiming: '12:30 PM - 02:30 PM',
          dinner: 'Vegetable Biryani, Mirchi Ka Salan, Onion Raitha',
          dinnerTiming: '07:30 PM - 10:00 PM',
          specialNote: 'Lemon juice with lunch'
        },
        {
          day: 'Wednesday',
          breakfast: 'Puri with Aloo Masala Gravy & Tea',
          breakfastTiming: '07:30 AM - 09:30 AM',
          lunch: 'Jeera Rice, Palak Dal, Aloo Gobi Masala & Curd',
          lunchTiming: '12:30 PM - 02:30 PM',
          dinner: 'Soft Chapati, Shahi Paneer, Steamed Rice & Dal',
          dinnerTiming: '07:30 PM - 10:00 PM',
          specialNote: 'Hot sweet corn soup in evening'
        },
        {
          day: 'Thursday',
          breakfast: 'Rava Upma with Tomato Chutney & Filter Coffee',
          breakfastTiming: '07:30 AM - 09:30 AM',
          lunch: 'Steamed Rice, Tomato Rasam, Cabbage Poriyal & Curd',
          lunchTiming: '12:30 PM - 02:30 PM',
          dinner: 'South Indian Tomato Rice, Boiled Egg / Veg Cutlet, Raita',
          dinnerTiming: '07:30 PM - 10:00 PM',
          specialNote: 'Onion pakoda snacks at 05:00 PM'
        },
        {
          day: 'Friday',
          breakfast: 'Ghee Ven Pongal, Medu Vada, Sambar & Tea',
          breakfastTiming: '07:30 AM - 09:30 AM',
          lunch: 'Steamed Rice, Mysore Sambar, Bhindi Fry & Curd',
          lunchTiming: '12:30 PM - 02:30 PM',
          dinner: 'Special Chicken Curry (Non-Veg) / Paneer Butter Masala (Veg), Chapati & Ghee Rice',
          dinnerTiming: '07:30 PM - 10:00 PM',
          specialNote: 'Friday Special Dinner feast'
        },
        {
          day: 'Saturday',
          breakfast: 'Set Dosa with Veg Saagu & Chutney',
          breakfastTiming: '07:30 AM - 09:30 AM',
          lunch: 'Traditional Andhra / South Indian Meals (Rice, Sambar, Dal, Curd)',
          lunchTiming: '12:30 PM - 02:30 PM',
          dinner: 'Egg Rice / Veg Fried Rice, Manchurian Gravy & Chapati',
          dinnerTiming: '07:30 PM - 10:00 PM',
          specialNote: 'Weekend kick-off'
        },
        {
          day: 'Sunday',
          breakfast: 'Poori Chana Masala, Kesari Bath & Coffee',
          breakfastTiming: '08:00 AM - 10:00 AM',
          lunch: 'Hyderabadi Chicken Dum Biryani (Non-Veg) / Royal Paneer Biryani (Veg), Mirchi Ka Salan, Raitha & Gulab Jamun',
          lunchTiming: '12:30 PM - 03:00 PM',
          dinner: 'Light Phulka Chapati, Dal Tadka, Steamed Rice, Rasam & Curd',
          dinnerTiming: '07:30 PM - 10:00 PM',
          specialNote: 'Grand Sunday Feast (Non-Veg Chicken & Veg Paneer)',
          sundaySpecial: {
            nonVeg: 'Hyderabadi Chicken Dum Biryani & Chicken Gravy',
            veg: 'Royal Shahi Paneer Biryani & Paneer Curry'
          }
        }
      ]
    });
    await weeklyMenu.save();

    // 8. Create Daily Food Items Calculation for Today
    const todayStr = new Date().toISOString().split('T')[0];

    const mondayBreakfast = new DailyFoodItem({
      pgId,
      date: todayStr,
      meal: 'Breakfast',
      items: [
        { name: 'Idly Batter / Pieces', category: 'Grains', quantity: 80, unit: 'pcs', pricePerUnit: 5, total: 400 },
        { name: 'Sambar Veg & Dal', category: 'Vegetables', quantity: 5, unit: 'L', pricePerUnit: 40, total: 200 },
        { name: 'Coconut Chutney', category: 'Vegetables', quantity: 3, unit: 'L', pricePerUnit: 50, total: 150 },
        { name: 'Milk & Tea', category: 'Beverage', quantity: 40, unit: 'cup', pricePerUnit: 5, total: 200 }
      ],
      mealTotal: 950,
      headCount: 35,
      costPerPlate: 27.14
    });
    await mondayBreakfast.save();

    const mondayLunch = new DailyFoodItem({
      pgId,
      date: todayStr,
      meal: 'Lunch',
      items: [
        { name: 'Sona Masoori Rice', category: 'Grains', quantity: 8, unit: 'kg', pricePerUnit: 60, total: 480 },
        { name: 'Toor Dal & Tadka', category: 'Grains', quantity: 4, unit: 'kg', pricePerUnit: 80, total: 320 },
        { name: 'Fresh Vegetable Curry', category: 'Vegetables', quantity: 3, unit: 'kg', pricePerUnit: 70, total: 210 },
        { name: 'Fresh Curd', category: 'Dairy', quantity: 4, unit: 'L', pricePerUnit: 40, total: 160 }
      ],
      mealTotal: 1170,
      headCount: 38,
      costPerPlate: 30.79
    });
    await mondayLunch.save();

    const mondayDinner = new DailyFoodItem({
      pgId,
      date: todayStr,
      meal: 'Dinner',
      items: [
        { name: 'Wheat Phulka Chapati', category: 'Grains', quantity: 80, unit: 'pcs', pricePerUnit: 5, total: 400 },
        { name: 'Paneer Butter Curry', category: 'Dairy', quantity: 5, unit: 'kg', pricePerUnit: 70, total: 350 },
        { name: 'Steamed Rice', category: 'Grains', quantity: 5, unit: 'kg', pricePerUnit: 60, total: 300 }
      ],
      mealTotal: 1050,
      headCount: 36,
      costPerPlate: 29.17
    });
    await mondayDinner.save();

    // 9. Create Attendance Records for Today
    for (let i = 0; i < savedResidents.length; i++) {
      const resDoc = savedResidents[i];
      let status = 'Present';
      let checkIn = '08:00 AM';
      let bEaten = true;
      let lEaten = true;
      let dEaten = true;

      if (i === 2) {
        status = 'Absent';
        checkIn = '—';
        bEaten = false;
        lEaten = true;
        dEaten = true;
      } else if (i === 1) {
        status = 'Present';
        bEaten = true;
        lEaten = false; // skipped lunch
        dEaten = true;
      } else if (i === 3) {
        status = 'Present';
        bEaten = true;
        lEaten = true;
        dEaten = false; // skipped dinner
      } else if (i === 7 || i === 8) {
        bEaten = false; // skipped breakfast
      }

      const att = new Attendance({
        pgId,
        date: todayStr,
        residentId: resDoc._id,
        residentName: resDoc.name,
        roomNumber: resDoc.roomNumber,
        residentStatus: status,
        checkInTime: checkIn,
        meals: {
          breakfast: { eaten: bEaten, optedOut: !bEaten, time: bEaten ? '08:15 AM' : '' },
          lunch: { eaten: lEaten, optedOut: !lEaten, time: lEaten ? '01:10 PM' : '' },
          dinner: { eaten: dEaten, optedOut: !dEaten, time: dEaten ? '08:20 PM' : '' }
        }
      });
      await att.save();
    }

    // 10. Create WiFi Details & Recharge Setup
    const wifi = new WiFi({
      pgId,
      networkName: 'Sri Lakshmi PG WiFi',
      password: 'SriLakshmi@5G',
      provider: 'Airtel Fiber',
      monthlyPlan: 999,
      speedMbps: 300,
      startDate: new Date('2026-11-01'),
      expiryDate: new Date('2026-11-30'),
      status: 'Active',
      rechargeChargePerResident: 10,
      rechargeHistory: [
        {
          date: new Date('2026-11-01'),
          amount: 999,
          planName: '300 Mbps Commercial Fiber Unlimited',
          provider: 'Airtel',
          expiryDate: new Date('2026-11-30')
        }
      ]
    });
    await wifi.save();

    // 11. Create Payments
    for (let i = 0; i < savedResidents.length; i++) {
      const resDoc = savedResidents[i];
      const isPaid = resDoc.paymentStatus === 'Paid';
      const payment = new Payment({
        pgId,
        residentId: resDoc._id,
        residentName: resDoc.name,
        roomNumber: resDoc.roomNumber,
        category: 'Monthly Room Rent',
        amount: resDoc.monthlyRent,
        month: 'November 2026',
        paymentMethod: i % 2 === 0 ? 'UPI' : 'Cash',
        status: isPaid ? 'Paid' : 'Pending',
        transactionId: isPaid ? `UPI${Math.floor(1000000000 + Math.random() * 9000000000)}` : '',
        receiptNumber: `REC-${10000 + i}`,
        paymentDate: new Date('2026-11-02'),
        notes: isPaid ? 'November Rent Paid via Google Pay' : 'Rent Pending for November'
      });
      await payment.save();
    }

    // Add Security Deposit Payments
    for (let i = 0; i < 5; i++) {
      const resDoc = savedResidents[i];
      await new Payment({
        pgId,
        residentId: resDoc._id,
        residentName: resDoc.name,
        roomNumber: resDoc.roomNumber,
        category: 'Security Deposit',
        amount: 5000,
        month: 'November 2026',
        paymentMethod: 'UPI',
        status: 'Paid',
        transactionId: `DEP${Math.floor(1000000000 + Math.random() * 9000000000)}`,
        receiptNumber: `DEP-${20000 + i}`,
        paymentDate: new Date('2026-11-01')
      }).save();
    }

    // 12. Create Expenses (Matching the prompt: Total ~₹1,03,000)
    const sampleExpenses = [
      { category: 'Food', title: 'Weekly Grocery & Milk Purchases', amount: 65000, paymentMethod: 'UPI', paidTo: 'Wholesale Mandi' },
      { category: 'Electricity', title: 'BESCOM Commercial Power Bill', amount: 8000, paymentMethod: 'UPI', paidTo: 'BESCOM' },
      { category: 'WiFi', title: 'Airtel Xstream High-Speed Commercial Plan', amount: 2000, paymentMethod: 'UPI', paidTo: 'Airtel Fiber' },
      { category: 'Employee Salary', title: 'Staff Salaries (Cook, Manager, Security, Cleaning)', amount: 20000, paymentMethod: 'Bank Transfer', paidTo: 'Staff Payroll' },
      { category: 'Maintenance', title: 'Plumbing & RO Purifier Filter Replacement', amount: 5000, paymentMethod: 'Cash', paidTo: 'Sri RO Tech' },
      { category: 'Other Expenses', title: 'Daily Cleaning Consumables & Trash Bags', amount: 3000, paymentMethod: 'Cash', paidTo: 'Local Mart' }
    ];

    for (const exp of sampleExpenses) {
      await new Expense({
        pgId,
        category: exp.category,
        title: exp.title,
        amount: exp.amount,
        date: new Date('2026-11-05'),
        paymentMethod: exp.paymentMethod,
        paidTo: exp.paidTo
      }).save();
    }

    // 13. Create Complaints
    const sampleComplaints = [
      {
        residentName: 'Rahul Sharma',
        roomNumber: '101',
        category: 'WiFi',
        priority: 'High',
        title: 'WiFi connection dropping on 1st Floor',
        description: 'Facing slow speeds and intermittent disconnects during office calls.',
        status: 'Pending',
        assignedEmployee: 'Ramesh Kumar (Manager)'
      },
      {
        residentName: 'Kiran Patel',
        roomNumber: '102',
        category: 'Water',
        priority: 'Medium',
        title: 'Bathroom tap leaking in Room 102',
        description: 'Bathroom washbasin tap has a steady slow leak.',
        status: 'Processing',
        assignedEmployee: 'Ravi Teja (Maintenance Staff)'
      },
      {
        residentName: 'Anil Verma',
        roomNumber: '104',
        category: 'Electricity',
        priority: 'Low',
        title: 'Ceiling fan makes slight squeaking noise',
        description: 'Fan speed 4 makes a sound at night. Needs lubrication.',
        status: 'Completed',
        assignedEmployee: 'Ravi Teja (Maintenance Staff)'
      }
    ];

    for (const cmp of sampleComplaints) {
      await new Complaint({
        pgId,
        ...cmp
      }).save();
    }

    // 14. Create Food Stock
    const sampleStocks = [
      { itemName: 'Sona Masoori Rice', unit: 'kg', openingStock: 50, purchased: 20, used: 15, remaining: 55, minAlertThreshold: 15 },
      { itemName: 'Refined Sunflower Oil', unit: 'L', openingStock: 10, purchased: 5, used: 3, remaining: 12, minAlertThreshold: 5 },
      { itemName: 'Toor Dal & Moong Dal', unit: 'kg', openingStock: 20, purchased: 10, used: 5, remaining: 25, minAlertThreshold: 8 },
      { itemName: 'Commercial LPG Cylinder', unit: 'cylinders', openingStock: 3, purchased: 2, used: 1, remaining: 4, minAlertThreshold: 2 },
      { itemName: 'Wheat Flour / Atta', unit: 'kg', openingStock: 40, purchased: 10, used: 10, remaining: 40, minAlertThreshold: 10 }
    ];

    for (const stk of sampleStocks) {
      await new FoodStock({
        pgId,
        ...stk
      }).save();
    }

    // 15. Create Notices
    const sampleNotices = [
      {
        title: '🍗 Grand Sunday Special Biryani Feast',
        category: 'Sunday Special',
        content: 'This Sunday Lunch features authentic Hyderabadi Dum Chicken Biryani & Chicken Curry (Non-Veg), alongside Royal Shahi Paneer Dum Biryani (Veg) with Gulab Jamun dessert.',
        priority: 'Important'
      },
      {
        title: '🚪 Night Main Gate Curfew Reminder (10:30 PM)',
        category: 'Gate Timings',
        content: 'Main gate closes at 10:30 PM sharp for resident safety. Shift workers please pre-notify warden at +91 9876543222.',
        priority: 'Normal'
      },
      {
        title: '📶 High-Speed 5G Wi-Fi Upgraded',
        category: 'WiFi & Internet',
        content: 'New commercial 300 Mbps mesh routers installed across all floors. SSID: Sri Lakshmi PG WiFi. Password: SriLakshmi@5G.',
        priority: 'Normal'
      }
    ];

    for (const notc of sampleNotices) {
      await new Notice({
        pgId,
        ...notc
      }).save();
    }

    console.log('✅ Seed completed successfully with 40 residents, 14 rooms, full menu, calculations, financials, wifi & employees!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding failed:', err);
    process.exit(1);
  }
}

seedDatabase();

