const mongoose = require('mongoose');

let mongoServerInstance = null;

const connectDB = async () => {
  const uri = process.env.MONGO_URI;

  // Try connecting to configured MongoDB URI if provided
  if (uri && uri.trim() !== '') {
    try {
      console.log(`[Database] Attempting connection to MongoDB at: ${uri}`);
      const conn = await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 4000,
      });
      console.log(`[Database] Connected to external MongoDB: ${conn.connection.host}`);
      return conn;
    } catch (err) {
      console.warn(`[Database] Could not connect to external MongoDB (${err.message}). Falling back to Embedded In-Memory Database...`);
    }
  }

  // Fallback to in-memory database
  try {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    console.log('[Database] Starting Embedded In-Memory MongoDB instance for seamless instant zero-config run...');
    mongoServerInstance = await MongoMemoryServer.create();
    const memoryUri = mongoServerInstance.getUri();
    const conn = await mongoose.connect(memoryUri);
    console.log(`[Database] Connected to Embedded MongoDB: ${memoryUri}`);

    // Auto-seed in-memory database if empty
    setTimeout(async () => {
      try {
        const Hotel = require('../models/Hotel');
        const count = await Hotel.countDocuments();
        if (count === 0) {
          console.log('[Database] In-memory database is empty. Auto-seeding initial Indore demo data...');
          const { seedInitialData } = require('../seed/seedData');
          await seedInitialData();
          console.log('[Database] Auto-seeding completed successfully!');
        }
      } catch (seedErr) {
        console.error('[Database] Auto-seeding error:', seedErr.message);
      }
    }, 1000);

    return conn;
  } catch (error) {
    console.error(`[Database] Critical Database Connection Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
