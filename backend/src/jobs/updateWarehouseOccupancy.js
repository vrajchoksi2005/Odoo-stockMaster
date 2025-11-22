const cron = require('node-cron');
const Warehouse = require('../models/Warehouse');
const Product = require('../models/Product');

/**
 * Background job to update warehouse occupancy statistics
 * Runs every hour
 */
const updateWarehouseOccupancyJob = cron.schedule('0 * * * *', async () => {
  try {
    console.log('[Warehouse Occupancy] Job started at', new Date().toISOString());

    // Get all active warehouses
    const warehouses = await Warehouse.find({ status: 'active' });

    for (const warehouse of warehouses) {
      // Get all products in this warehouse
      const products = await Product.find({
        'warehouseStocks.warehouse': warehouse._id,
        status: 'active'
      });

      // Calculate total quantity
      let totalQuantity = 0;
      products.forEach(product => {
        const warehouseStock = product.warehouseStocks.find(
          ws => ws.warehouse.toString() === warehouse._id.toString()
        );
        if (warehouseStock) {
          totalQuantity += warehouseStock.quantity;
        }
      });

      // Calculate occupancy percentage
      const occupancyPercentage = warehouse.capacity > 0
        ? ((totalQuantity / warehouse.capacity) * 100).toFixed(2)
        : 0;

      console.log(`[Warehouse Occupancy] ${warehouse.name}: ${totalQuantity}/${warehouse.capacity} (${occupancyPercentage}%)`);

      // You can add logic here to create notifications if occupancy is too high
      if (parseFloat(occupancyPercentage) > 90) {
        const User = require('../models/User');
        const Notification = require('../models/Notification');

        // Notify admin and managers
        const users = await User.find({
          role: { $in: ['admin', 'manager'] },
          status: 'active'
        });

        const notifications = users.map(user => ({
          user: user._id,
          type: 'warehouse_capacity',
          title: 'High Warehouse Occupancy',
          message: `${warehouse.name} is at ${occupancyPercentage}% capacity (${totalQuantity}/${warehouse.capacity} units)`,
          data: {
            warehouse: warehouse._id,
            warehouseName: warehouse.name,
            occupancy: totalQuantity,
            capacity: warehouse.capacity,
            occupancyPercentage: parseFloat(occupancyPercentage)
          }
        }));

        await Notification.insertMany(notifications);
        console.log(`[Warehouse Occupancy] Created high occupancy alerts for ${warehouse.name}`);
      }
    }

    console.log('[Warehouse Occupancy] Job completed successfully');
  } catch (error) {
    console.error('[Warehouse Occupancy] Job failed:', error);
  }
}, {
  scheduled: false // Will be started manually from server.js
});

module.exports = { updateWarehouseOccupancyJob };
