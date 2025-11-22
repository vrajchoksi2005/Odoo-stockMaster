const cron = require('node-cron');
const Product = require('../models/Product');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { isLowStock, isOutOfStock } = require('../utils/stockCalculator');

/**
 * Background job to check for low stock products and send notifications
 * Runs every day at 9:00 AM
 */
const lowStockAlertJob = cron.schedule('0 9 * * *', async () => {
  try {
    console.log('[Low Stock Alert] Job started at', new Date().toISOString());

    // Get all active products
    const products = await Product.find({ status: 'active' })
      .populate('warehouseStocks.warehouse', 'name');

    // Find low stock and out of stock products
    const lowStockProducts = [];
    const outOfStockProducts = [];

    products.forEach(product => {
      if (isOutOfStock(product)) {
        outOfStockProducts.push(product);
      } else if (isLowStock(product)) {
        lowStockProducts.push(product);
      }
    });

    // Get admin and manager users
    const users = await User.find({
      role: { $in: ['admin', 'manager'] },
      status: 'active'
    });

    // Create notifications for low stock products
    if (lowStockProducts.length > 0) {
      const notifications = [];
      
      users.forEach(user => {
        lowStockProducts.forEach(product => {
          const totalQuantity = product.warehouseStocks.reduce((sum, ws) => sum + ws.quantity, 0);
          
          notifications.push({
            user: user._id,
            type: 'low_stock',
            title: 'Low Stock Alert',
            message: `${product.name} (SKU: ${product.sku}) is running low. Current stock: ${totalQuantity}, Minimum: ${product.minStockLevel}`,
            data: {
              product: product._id,
              productName: product.name,
              sku: product.sku,
              currentStock: totalQuantity,
              minStockLevel: product.minStockLevel
            }
          });
        });
      });

      await Notification.insertMany(notifications);
      console.log(`[Low Stock Alert] Created ${notifications.length} notifications for ${lowStockProducts.length} low stock products`);
    }

    // Create notifications for out of stock products
    if (outOfStockProducts.length > 0) {
      const notifications = [];
      
      users.forEach(user => {
        outOfStockProducts.forEach(product => {
          notifications.push({
            user: user._id,
            type: 'out_of_stock',
            title: 'Out of Stock Alert',
            message: `${product.name} (SKU: ${product.sku}) is out of stock across all warehouses`,
            data: {
              product: product._id,
              productName: product.name,
              sku: product.sku
            }
          });
        });
      });

      await Notification.insertMany(notifications);
      console.log(`[Low Stock Alert] Created ${notifications.length} notifications for ${outOfStockProducts.length} out of stock products`);
    }

    console.log('[Low Stock Alert] Job completed successfully');
  } catch (error) {
    console.error('[Low Stock Alert] Job failed:', error);
  }
}, {
  scheduled: false // Will be started manually from server.js
});

module.exports = { lowStockAlertJob };
