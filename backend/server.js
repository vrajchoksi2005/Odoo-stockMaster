const app = require('./src/app');
const connectDB = require('./src/config/db');
const { lowStockAlertJob } = require('./src/jobs/lowStockAlert');
const { updateWarehouseOccupancyJob } = require('./src/jobs/updateWarehouseOccupancy');

// Load environment variables
require('dotenv').config();

// Connect to database
connectDB();

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`🚀 Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
  
  // Start background jobs in production
  if (process.env.NODE_ENV === 'production') {
    console.log('📅 Starting background jobs...');
    lowStockAlertJob.start();
    updateWarehouseOccupancyJob.start();
    console.log('✅ Background jobs started successfully');
  }
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.log('❌ UNHANDLED REJECTION! Shutting down...');
  console.log(err.name, err.message);
  server.close(() => {
    process.exit(1);
  });
});

// Handle SIGTERM
process.on('SIGTERM', () => {
  console.log('👋 SIGTERM RECEIVED. Shutting down gracefully');
  if (process.env.NODE_ENV === 'production') {
    lowStockAlertJob.stop();
    updateWarehouseOccupancyJob.stop();
  }
  server.close(() => {
    console.log('💥 Process terminated!');
  });
});
