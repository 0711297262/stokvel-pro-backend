const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Connect to MongoDB Atlas
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost/stokvel-test';
mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('✅ Connected to MongoDB Atlas'))
.catch(err => console.error('❌ MongoDB connection error:', err));

// Simple User Schema for testing
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  mobile: { type: String },
  password: { type: String, required: true },
  trustScore: { type: Number, default: 5.0 },
  totalSavings: { type: Number, default: 0 }
}, { timestamps: true });

const User = mongoose.model('User', userSchema);

// Simple Group Schema for testing
const groupSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, required: true },
  monthlyContribution: { type: Number, required: true },
  description: String,
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  totalSavings: { type: Number, default: 0 }
}, { timestamps: true });

const Group = mongoose.model('Group', groupSchema);

// TEST ROUTES
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Stokvel Pro Test API is running!',
    timestamp: new Date().toISOString()
  });
});

// Test user registration
app.post('/api/test-signup', async (req, res) => {
  try {
    const { name, email, mobile, password } = req.body;
    
    const user = new User({
      name,
      email,
      mobile: mobile || '082 000 0001',
      password // In production, hash this!
    });
    
    await user.save();
    
    res.json({ 
      success: true, 
      message: '✅ TEST ACCOUNT CREATED - No real verification',
      userId: user._id,
      user: { name, email, mobile }
    });
  } catch (error) {
    res.status(400).json({ 
      success: false,
      error: error.message 
    });
  }
});

// Test group creation
app.post('/api/test-create-group', async (req, res) => {
  try {
    const { name, type, monthlyContribution, description, userId } = req.body;
    
    const group = new Group({
      name,
      type,
      monthlyContribution,
      description,
      createdBy: userId
    });
    
    await group.save();
    
    res.json({
      success: true,
      message: '✅ TEST GROUP CREATED',
      groupId: group._id,
      group: { name, type, monthlyContribution }
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Test payment simulation
app.post('/api/test-payment', async (req, res) => {
  const { amount, groupId, userId, reference } = req.body;
  
  // Simulate payment processing delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  res.json({
    success: true,
    message: '✅ TEST PAYMENT - No real money processed',
    receipt: `TEST-RCPT-${Date.now()}`,
    amount: amount,
    reference: reference || 'Test payment',
    timestamp: new Date().toISOString()
  });
});

// Get all groups (for testing)
app.get('/api/test-groups', async (req, res) => {
  try {
    const groups = await Group.find().populate('createdBy', 'name email');
    res.json({ success: true, groups });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`🚀 Stokvel Pro Test Server running on port ${PORT}`);
  console.log(`📊 MongoDB URI: ${process.env.MONGODB_URI ? 'Set' : 'Not set'}`);
});
