const mongoose = require('mongoose');
require('dotenv').config();

const uri = process.env.MONGODB_URI;

console.log('📡 Testing MongoDB connection...');
console.log(`🔗 Using database: resqfood`);

mongoose.connect(uri, {
  serverSelectionTimeoutMS: 10000,
})
.then(() => {
  console.log('✅ MongoDB connected successfully!');
  process.exit(0);
})
.catch(err => {
  console.error('❌ Connection error:', err.message);
  process.exit(1);
});