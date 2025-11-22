require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');

const dropCollections = async () => {
  try {
    await connectDB();
    console.log('Connected to MongoDB');
    
    const db = mongoose.connection.db;
    const collections = await db.listCollections().toArray();
    
    for (let collection of collections) {
      console.log(`Dropping collection: ${collection.name}`);
      await db.dropCollection(collection.name);
    }
    
    console.log('All collections dropped successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

dropCollections();
