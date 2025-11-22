require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');

// Import models
const User = require('../models/User');
const Category = require('../models/Category');
const Warehouse = require('../models/Warehouse');
const Product = require('../models/Product');
const Receipt = require('../models/Receipt');
const DeliveryOrder = require('../models/DeliveryOrder');
const InternalTransfer = require('../models/InternalTransfer');
const InventoryAdjustment = require('../models/InventoryAdjustment');
const StockLedger = require('../models/StockLedger');
const Notification = require('../models/Notification');

// Connect to database
connectDB();

const seedDatabase = async () => {
  try {
    console.log('Starting database seed...');

    // Clear existing data
    await User.deleteMany({});
    await Category.deleteMany({});
    await Warehouse.deleteMany({});
    await Product.deleteMany({});
    await Receipt.deleteMany({});
    await DeliveryOrder.deleteMany({});
    await InternalTransfer.deleteMany({});
    await InventoryAdjustment.deleteMany({});
    await StockLedger.deleteMany({});
    await Notification.deleteMany({});
    console.log('Cleared existing data');

    // Create users
    const adminUser = await User.create({
      name: 'Admin User',
      email: 'admin@stockmaster.com',
      password: 'admin123',
      role: 'admin',
      phone: '+1234567890'
    });

    const managerUser = await User.create({
      name: 'Manager User',
      email: 'manager@stockmaster.com',
      password: 'manager123',
      role: 'manager',
      phone: '+1234567891'
    });

    console.log('Created users');

    // Create warehouses
    const warehouse1 = await Warehouse.create({
      name: 'Main Warehouse',
      code: 'WH-001',
      location: '123 Main Street, New York, NY 10001, USA',
      manager: managerUser._id,
      capacity: 10000
    });

    const warehouse2 = await Warehouse.create({
      name: 'Secondary Warehouse',
      code: 'WH-002',
      location: '456 Second Avenue, Los Angeles, CA 90001, USA',
      manager: managerUser._id,
      capacity: 8000
    });

    console.log('Created warehouses');

    // Update warehouse staff user
    const warehouseStaff = await User.create({
      name: 'Warehouse Staff',
      email: 'staff@stockmaster.com',
      password: 'staff123',
      role: 'warehouse_staff',
      phone: '+1234567894',
      assignedWarehouse: warehouse1._id
    });

    console.log('Created warehouse staff');

    // Create categories
    const categories = await Category.insertMany([
      { name: 'Electronics', description: 'Electronic devices and accessories' },
      { name: 'Furniture', description: 'Office and home furniture' },
      { name: 'Office Supplies', description: 'Stationery and office equipment' },
      { name: 'Clothing', description: 'Apparel and accessories' },
      { name: 'Food & Beverage', description: 'Food and drink products' }
    ]);

    console.log('Created categories');

    // Create products
    const products = await Product.insertMany([
      {
        name: 'Laptop Dell XPS 15',
        description: 'High-performance laptop for professionals',
        sku: 'ELEC-LAP-001',
        barcode: '1234567890123',
        category: categories[0]._id,
        unitPrice: 1299.99,
        unit: 'piece',
        minStockLevel: 10,
        maxStockLevel: 100,
        warehouseStocks: [
          { warehouse: warehouse1._id, quantity: 45 },
          { warehouse: warehouse2._id, quantity: 30 }
        ],
        createdBy: adminUser._id
      },
      {
        name: 'Office Chair Ergonomic',
        description: 'Comfortable ergonomic office chair',
        sku: 'FURN-CHA-001',
        barcode: '1234567890124',
        category: categories[1]._id,
        unitPrice: 299.99,
        unit: 'piece',
        minStockLevel: 15,
        maxStockLevel: 80,
        warehouseStocks: [
          { warehouse: warehouse1._id, quantity: 8 },
          { warehouse: warehouse2._id, quantity: 12 }
        ],
        createdBy: adminUser._id
      },
      {
        name: 'Printer Paper A4',
        description: 'Premium quality A4 paper 500 sheets',
        sku: 'OFFI-PAP-001',
        barcode: '1234567890125',
        category: categories[2]._id,
        unitPrice: 5.99,
        unit: 'ream',
        minStockLevel: 100,
        maxStockLevel: 500,
        warehouseStocks: [
          { warehouse: warehouse1._id, quantity: 250 },
          { warehouse: warehouse2._id, quantity: 180 }
        ],
        createdBy: adminUser._id
      },
      {
        name: 'Wireless Mouse',
        description: 'Ergonomic wireless mouse with USB receiver',
        sku: 'ELEC-MOU-001',
        barcode: '1234567890126',
        category: categories[0]._id,
        unitPrice: 24.99,
        unit: 'piece',
        minStockLevel: 20,
        maxStockLevel: 150,
        warehouseStocks: [
          { warehouse: warehouse1._id, quantity: 85 },
          { warehouse: warehouse2._id, quantity: 65 }
        ],
        createdBy: adminUser._id
      },
      {
        name: 'Standing Desk',
        description: 'Adjustable height standing desk',
        sku: 'FURN-DES-001',
        barcode: '1234567890127',
        category: categories[1]._id,
        unitPrice: 599.99,
        unit: 'piece',
        minStockLevel: 5,
        maxStockLevel: 30,
        warehouseStocks: [
          { warehouse: warehouse1._id, quantity: 3 },
          { warehouse: warehouse2._id, quantity: 7 }
        ],
        createdBy: adminUser._id
      }
    ]);

    console.log('Created products');

    // Create sample notifications
    await Notification.insertMany([
      {
        user: adminUser._id,
        type: 'low_stock',
        title: 'Low Stock Alert',
        message: 'Office Chair Ergonomic is running low on stock',
        data: {
          product: products[1]._id,
          productName: 'Office Chair Ergonomic'
        }
      },
      {
        user: managerUser._id,
        type: 'system',
        title: 'Welcome to StockMaster',
        message: 'Your account has been successfully created',
        isRead: true,
        readAt: new Date()
      }
    ]);

    console.log('Created notifications');

    console.log('\n=================================');
    console.log('Database seeded successfully!');
    console.log('=================================');
    console.log('\nTest Credentials:');
    console.log('-------------------');
    console.log('Admin:');
    console.log('  Email: admin@stockmaster.com');
    console.log('  Password: admin123');
    console.log('\nManager:');
    console.log('  Email: manager@stockmaster.com');
    console.log('  Password: manager123');
    console.log('\nWarehouse Staff:');
    console.log('  Email: staff@stockmaster.com');
    console.log('  Password: staff123');
    console.log('=================================\n');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

// Run seed
seedDatabase();
