const mongoose = require('mongoose');

const dotenv = require('dotenv');
dotenv.config();


async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is not set in environment variables');
  }

  try {
    await mongoose.connect(uri, {
      // Mongoose 8 handles options defaults; keep minimal.
      dbName: undefined
    });

    // eslint-disable-next-line no-console
    console.log('MongoDB connected');
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('MongoDB connection error:', err);
    throw err;
  }
}

module.exports = connectDB;

