const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const authRoutes = require('./routes/auth');
const foodRoutes = require('./routes/food');
const userRoutes = require('./routes/users');

dotenv.config();

const app = express();

// Middleware
app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    try {
      const parsed = new URL(origin);
      const allowedHosts = ['localhost', '127.0.0.1'];
      const allowedLocalNetwork = parsed.hostname.startsWith('192.168.');

      if (parsed.port === '3000' && (allowedHosts.includes(parsed.hostname) || allowedLocalNetwork)) {
        return callback(null, true);
      }
    } catch (err) {
      // ignore invalid origin values
    }
    return callback(new Error(`Not allowed by CORS: ${origin}`));
  },
  credentials: true
}));
app.use(express.json());

// Database connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/resqfood', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('✅ MongoDB connected'))
.catch(err => console.error('❌ MongoDB connection error:', err));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/foods', foodRoutes);
app.use('/api/users', userRoutes);
const charityRoutes = require('./routes/charity');
app.use('/api/charity', charityRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'ResQ-Food API is running' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n${'='.repeat(50)}`);
  console.log('🍽️ ResQ Food AI Platform');
  console.log(`${'='.repeat(50)}`);
  console.log(`🌐 Server running at: http://localhost:${PORT}`);
  console.log(`${'='.repeat(50)}\n`);
});

// Add this line with other routes
//const charityRoutes = require('./routes/charity');

// Add this after other route registrations
//app.use('/api/charity', charityRoutes);