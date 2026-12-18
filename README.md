# 🏢 PG Management Pro — Complete Enterprise PG Business Platform

A state-of-the-art, full-stack PG Management Website built using the **MERN Stack** (React.js, Tailwind CSS, Node.js, Express.js, and MongoDB). Designed to help PG owners, hostel managers, mess cooks, staff, and residents operate 100% online without physical notebooks or Excel spreadsheets.

---

## 🌐 Live Running Endpoints
- **Web Application Portal:** [http://localhost:5000](http://localhost:5000)
- **API Health Check:** [http://localhost:5000/api/health](http://localhost:5000/api/health)
- **API Dashboard Summary:** [http://localhost:5000/api/dashboard/summary](http://localhost:5000/api/dashboard/summary)

---

## 🔑 Pre-Seeded Demo Login Credentials

You can test any role instantly via the **Quick Role Buttons** on the Login screen or using the credentials below:

| User Role | Name | Phone Number | Password | Permitted Access Scope |
| :--- | :--- | :--- | :--- | :--- |
| 👑 **PG Owner** | Gangireddy | `9876543210` | `password123` | Full Access: P&L Financials, Rooms, Residents, Daily Food Cost, Staff, WiFi, Reports |
| 👔 **Property Manager** | Ramesh Kumar | `9876543220` | `manager123` | Operational Desk: Check-ins, Bed shifts, Attendance, Complaints, Notice board |
| 🍳 **Food Manager / Cook** | Suresh Gowda | `9876543221` | `cook123` | Kitchen Workbench: Weekly Menus, Daily Food Items, Headcounts, Food Stock |
| 👤 **Resident (Tenant)** | Rahul Sharma | `9876543010` | `resident123` | Resident Self-Service: My Room & Bed, Rent Ledger, Daily Menu, WiFi Pass, Raise Ticket |
| 🛡️ **Master Admin** | Administrator | `9999999999` | `admin123` | Multi-PG Property management & system audit |

---

## 🌟 16 Core Features & Modules Implemented

### 1. 🔐 Four Separate Login Types (RBAC)
- **PG Owner:** Complete business command center, profit & loss, confidential financials, staff payroll.
- **PG Manager / Staff:** Role-scoped desk for check-ins, bed management, roll-calls, and maintenance tickets.
- **PG Resident:** Isolated personal view (Room 101, Bed 1, rent due date, meals menu, WiFi copy, raise tickets).
- **Master Admin:** Multi-property SaaS administrator.

### 2. 📊 PG Owner Dashboard & 1-Click Daily PG Summary
- **9 KPI Metrics:** Total Residents (40), Total Bed Capacity (50), Occupied Beds (40), Available Beds (10).
- **Meal Counts:** Breakfast (35), Lunch (38), Dinner (36) -> Total 109 Plates served today.
- **Financial Counters:** Monthly Income (₹2,05,000), Monthly Expenses (₹1,03,000), Net Profit (₹1,02,000).
- **Daily Food Cost:** ₹3,170 with automatic ₹29.08 cost-per-plate calculation.
- **One-Click Daily Summary Banner:** Highlights absent residents, pending complaints, WiFi expiry alerts, and overdue rent.

### 3. 🛏️ Interactive Room Management Matrix
- **4 Visual Bed Statuses:**
  - 🟢 **Green:** Available Beds (Vacant for instant allocation)
  - 🔴 **Red:** Full (All beds allocated)
  - 🟡 **Yellow:** Partially Occupied
  - ⚪ **Grey:** Under Maintenance / Deep Cleaning
- Add Room, Edit Room, Delete Room, Bed level tracking (Bed 1, Bed 2, Bed 3, Bed 4), AC/Non-AC types, Attached/Common washrooms.

### 4. 👥 Resident Management & Tenant Lifecycle
- **Tenant Profile:** Full Name, Phone, Email, Age, Gender, Room Number, Bed Label, Joining Date, Monthly Rent, Security Deposit, Food Preference (Veg/Non-Veg), Emergency Contact.
- **Actions:** Add Resident, Edit, Delete, Vacate Resident (frees up bed immediately), Payment history & Attendance history.
- Automatic occupancy synchronization with the room matrix.

### 5. 🍲 Weekly Food Menu Management (Monday to Sunday)
- 7-Day matrix across Breakfast, Lunch, Dinner, Evening snacks.
- **Sunday Special Grand Feast:** Highlighting authentic Hyderabadi Chicken Dum Biryani (Non-Veg) vs Royal Shahi Paneer Biryani (Veg).
- **1-Click Publishing Mechanism:** Published menu becomes immediately visible to all residents.
- Chef-curated default presets with 1-click restore.

### 6. 🧮 Daily Food Cost Engine (Itemized Calculation)
- **Formula:** `Total = Quantity × Price` calculated in real time as values change.
- Measures units: `kg`, `L`, `pcs`, `packet`, `cups`.
- **Monday Breakfast Example:** Idly (80 pcs × ₹5 = ₹400), Sambar (5 L × ₹40 = ₹200), Chutney (3 L × ₹50 = ₹150), Tea (40 cups × ₹5 = ₹200) -> Subtotal = ₹950.
- **Monday Lunch Example:** Rice (8 kg × ₹60 = ₹480), Dal (4 kg × ₹80 = ₹320), Veg Curry (3 kg × ₹70 = ₹210), Curd (4 L × ₹40 = ₹160) -> Subtotal = ₹1,170.
- **Monday Dinner Example:** Chapati (80 pcs × ₹5 = ₹400), Curry (5 kg × ₹70 = ₹350), Rice (5 kg × ₹60 = ₹300) -> Subtotal = ₹1,050.
- **Daily Food Expense:** ₹950 + ₹1,170 + ₹1,050 = **₹3,170**.
- Automatically synchronizes with the financial Expense ledger so the owner never enters food bills twice!

### 7. 📋 Dual Attendance Management
- **Stream A (Resident Security):** Resident, Room, Check-in Time, Status (Present, Absent, Leave, Late). Bulk mark present enabled.
- **Stream B (Food / Meal Headcount):** Resident, Breakfast (Yes/No), Lunch (Yes/No), Dinner (Yes/No). Real-time tracking of plates served vs skipped meals to eliminate kitchen food waste.

### 8. 📶 Wi-Fi Management & Smart Recharge
- Network SSID (`Sri Lakshmi PG WiFi`), Provider (`Airtel Fiber`), Monthly Plan (`₹999`), Password (`SriLakshmi@5G`).
- **1-Click Password Copy:** Residents copy the WiFi password with one tap.
- **Expiry Countdown:** Alerts owner before broadband cut-off.
- **Per-Person Recharge Engine:** Formula: `Residents × ₹10 = Total Recharge` (e.g. 40 Residents × ₹10 = ₹400) kept distinct from the ISP broadband recharge.

### 9. 💳 Payments & UPI Integration
- Categories: Monthly Room Rent, Security Deposit, WiFi Charges, Food Charges, Other Charges.
- Methods: UPI (Google Pay, PhonePe, Paytm, BHIM), Cash, Bank Transfer.
- **Dynamic UPI QR Code:** Generates `upi://pay?pa=...` deep-link QR codes for instant mobile app scanning.
- **Digital Printable Receipts:** One-click official receipt generation with transaction reference.

### 10. 🧾 Expenses Ledger
- Categories: Food, Electricity (EB), WiFi, Employee Salaries, Maintenance & Repairs, Other Overheads.
- Automatic subcategory aggregation and real-time total.

### 11. 📈 Financial & Food Reports (P&L)
- **Weekly Food Report:** Day-by-day table (Monday to Sunday) summing to ₹21,470.
- **Monthly Financial Report:** Incomes (₹2,05,000) − Expenses (₹1,03,000) = **Net Profit ₹1,02,000** (49.8% margin).
- Export to Excel / CSV and Print Report view.

### 12. 🛠️ Complaint Management Desk
- Categories: WiFi, Electricity, Water & Plumbing, Food, Cleaning, Room Maintenance.
- Priorities: Low, Medium, High.
- Workflow: Pending -> In Processing -> Completed.

### 13. 🤖 AI Chatbot — PG Assistant
- Role-grounded assistant querying real-time MongoDB database information:
  - *Owner:* "How many residents are staying?", "What is today's food expense?", "What is this month's profit?", "Which rooms are available?"
  - *Resident:* "What is today's dinner?", "What is my room number and rent?", "What is the WiFi password?"
  - *Strict RBAC Guardrails:* Residents cannot query owner financials or other tenants' data.

### 14. 📦 Food Stock & Inventory Ledger
- Tracks Rice, Sunflower Oil, Toor Dal, Wheat Atta, and Commercial LPG Cylinders.
- Formula: `Remaining = Opening Stock + Purchased − Used`.
- Low-stock visual warning badges.

### 15. 📢 Notice Board & Announcements
- Broadcasts categorized notices: Sunday Special, Gate Timings (10:30 PM), WiFi Upgrades, Urgent Maintenance.

---

## 🛠️ Quick Commands

```powershell
# 1. Re-seed database with clean demo records
npm run seed

# 2. Build production assets
npm run build

# 3. Start production server on http://localhost:5000
npm start
```

