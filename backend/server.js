// server.js

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');

// ==== Import route files ====
const purchaseRoutes = require('./routes/purchase.routes');
const bfminutesmeetingroutes = require('./routes/bfminutesmeetingroutes');
const bfMinutesRoutes = require('./routes/bfminutesroutes');
const bfConvenerApprovalRoutes = require('./routes/bfconvenerapprovalroutes');
const hodStep2ApprovalRoutes = require('./routes/hodStep2ApprovalRoutes');
const bfenquiryRoutes = require('./routes/bfenquiryroutes');
const bfcomparativeroutes = require('./routes/bfcomparativeroutes');
const bfMeetingIntimationRoutes = require('./routes/bfmeetingintimationroutes');
const bfsupplyordersRoutes = require('./routes/bfsupplyroutes');
const bfsanctionroutes = require('./routes/bfsanctionroutes');
const bfstackentryroutes = require('./routes/bfstackentryroutes');
const bfclaimbillroutes = require('./routes/bfclaimbillroutes');
const bfAuditremarkRoutes = require('./routes/bfauditremarkroutes');

const app = express();
const PORT = process.env.PORT || 5000;

// ==== Middleware ====
app.use(cors());
app.use(express.json());

// ==== User schema and model ====
const userSchema = new mongoose.Schema({
  username: String,
  password: String,
  role: String, // 'hod' or 'admin'
});
const User = mongoose.model('User', userSchema);

// ==== Helper: Seed default HOD user, if none present ====
async function createHODUser() {
  try {
    const existingUser = await User.findOne({ username: 'dcse', role: 'hod' });
    if (!existingUser) {
      const hashedPassword = await bcrypt.hash('dcse@123', 10);
      const user = new User({ username: 'dcse', password: hashedPassword, role: 'hod' });
      await user.save();
      console.log('✅ Default HOD user created');
    }
  } catch (err) {
    console.error('Error seeding HOD user:', err);
  }
}

// ==== MongoDB connection and App Bootstrapping ====
async function startServer() {
  try {
    await mongoose.connect('mongodb://127.0.0.1:27017/purchase-portal');
    console.log('✅ MongoDB connected');
    await createHODUser();

    // ==== API Endpoints ====

    // --- HOD Login ---
    app.post('/api/hod-login', async (req, res) => {
      const { username, password } = req.body;
      try {
        const user = await User.findOne({ username, role: 'hod' });
        if (!user)
          return res.status(401).json({ message: 'Invalid username' });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch)
          return res.status(401).json({ message: 'Invalid password' });

        res.status(200).json({ message: 'Login successful' });
      } catch (err) {
        console.error('HOD login error:', err);
        res.status(500).json({ message: 'Server error' });
      }
    });

    // --- Admin Register ---
    app.post('/api/admin-register', async (req, res) => {
      const { username, password } = req.body;
      try {
        const existingAdmin = await User.findOne({ username, role: 'admin' });
        if (existingAdmin)
          return res.status(400).json({ message: 'Admin already exists' });

        const hashedPassword = await bcrypt.hash(password, 10);
        const newAdmin = new User({ username, password: hashedPassword, role: 'admin' });
        await newAdmin.save();

        res.status(201).json({ message: 'Admin registered successfully' });
      } catch (err) {
        console.error('Admin register error:', err);
        res.status(500).json({ message: 'Server error' });
      }
    });

    // --- Admin Login ---
    app.post('/api/admin-login', async (req, res) => {
      const { username, password } = req.body;
      try {
        const admin = await User.findOne({ username, role: 'admin' });
        if (!admin)
          return res.status(401).json({ message: 'Invalid username' });

        const isMatch = await bcrypt.compare(password, admin.password);
        if (!isMatch)
          return res.status(401).json({ message: 'Invalid password' });

        res.status(200).json({ message: 'Login successful' });
      } catch (err) {
        console.error('Admin login error:', err);
        res.status(500).json({ message: 'Server error' });
      }
    });

    // ==== Mount routes ====
    app.use('/api/purchases', purchaseRoutes);
    app.use('/api/bfminutesmeeting', bfminutesmeetingroutes);
    app.use('/api/bfminutes', bfMinutesRoutes);
    app.use('/api/bfconvenerapproval', bfConvenerApprovalRoutes);
    app.use('/api/hod', hodStep2ApprovalRoutes);
    app.use('/api/bfenquiry', bfenquiryRoutes);
    app.use('/api/bfcomparative', bfcomparativeroutes);
    app.use('/api/bfmeetingintimation', bfMeetingIntimationRoutes);
    app.use('/api/bfsupplyorders', bfsupplyordersRoutes);
    app.use('/api/bfsanction', bfsanctionroutes);
    app.use('/api/bfstackentry', bfstackentryroutes);
    app.use('/api/bfclaimbill', bfclaimbillroutes);
    app.use('/api/bfauditremark', bfAuditremarkRoutes);

    // ==== Start Server ====
    app.listen(PORT, () => {
      console.log(`🚀 Server is running on http://localhost:${PORT}`);
    });

  } catch (err) {
    console.error('❌ Failed to start server:', err);
    process.exit(1);
  }
}

// ==== Run Bootstrapping ====
startServer();

// ==== Good Practice: Catch Unhandled Promise Errors Globally ====
process.on('unhandledRejection', err => {
  console.error('UNHANDLED REJECTION:', err);
});
