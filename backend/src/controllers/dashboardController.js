const Product = require('../models/Product');
const Category = require('../models/Category');
const Warehouse = require('../models/Warehouse');
const StockLedger = require('../models/StockLedger');
const { isLowStock, isOutOfStock, getStockStatus } = require('../utils/stockCalculator');

// @desc    Get dashboard statistics
// @route   GET /api/dashboard/stats
// @access  Private
exports.getDashboardStats = async (req, res, next) => {
  try {
    const warehouseFilter = req.user.role === 'warehouse_staff' && req.user.assignedWarehouse
      ? { 'warehouseStocks.warehouse': req.user.assignedWarehouse }
      : {};

    // Total products
    const totalProducts = await Product.countDocuments({ ...warehouseFilter, status: 'active' });

    // Low stock products
    const products = await Product.find({ ...warehouseFilter, status: 'active' }).populate('warehouseStocks.warehouse');
    const lowStockCount = products.filter(p => isLowStock(p)).length;
    const outOfStockCount = products.filter(p => isOutOfStock(p)).length;

    // Total warehouses
    const totalWarehouses = req.user.role === 'admin' 
      ? await Warehouse.countDocuments({ status: 'active' })
      : 1;

    // Recent stock movements
    const recentMovements = await StockLedger.find(warehouseFilter)
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('product', 'name sku')
      .populate('warehouse', 'name')
      .populate('performedBy', 'name');

    // Stock value calculation
    let totalStockValue = 0;
    products.forEach(product => {
      const totalQuantity = product.warehouseStocks.reduce((sum, ws) => sum + ws.quantity, 0);
      totalStockValue += totalQuantity * product.unitPrice;
    });

    res.status(200).json({
      success: true,
      data: {
        stats: {
          totalProducts,
          lowStockCount,
          outOfStockCount,
          totalWarehouses,
          totalStockValue
        },
        recentMovements
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get movement trends
// @route   GET /api/dashboard/trends
// @access  Private
exports.getMovementTrends = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    
    const dateFilter = {};
    if (startDate && endDate) {
      dateFilter.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const warehouseFilter = req.user.role === 'warehouse_staff' && req.user.assignedWarehouse
      ? { warehouse: req.user.assignedWarehouse }
      : {};

    const trends = await StockLedger.aggregate([
      { $match: { ...dateFilter, ...warehouseFilter } },
      {
        $group: {
          _id: {
            date: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            movementType: '$movementType'
          },
          totalQuantity: { $sum: { $abs: '$quantityChanged' } },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.date': 1 } }
    ]);

    res.status(200).json({
      success: true,
      data: { trends }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get top products
// @route   GET /api/dashboard/top-products
// @access  Private
exports.getTopProducts = async (req, res, next) => {
  try {
    const { limit = 10, type = 'most_moved' } = req.query;

    const warehouseFilter = req.user.role === 'warehouse_staff' && req.user.assignedWarehouse
      ? { warehouse: req.user.assignedWarehouse }
      : {};

    let topProducts;

    if (type === 'most_moved') {
      topProducts = await StockLedger.aggregate([
        { $match: warehouseFilter },
        {
          $group: {
            _id: '$product',
            totalMovements: { $sum: { $abs: '$quantityChanged' } },
            count: { $sum: 1 }
          }
        },
        { $sort: { totalMovements: -1 } },
        { $limit: parseInt(limit) },
        {
          $lookup: {
            from: 'products',
            localField: '_id',
            foreignField: '_id',
            as: 'product'
          }
        },
        { $unwind: '$product' }
      ]);
    } else if (type === 'highest_value') {
      const products = await Product.find({ status: 'active' }).limit(parseInt(limit));
      topProducts = products.map(p => ({
        product: p,
        value: p.warehouseStocks.reduce((sum, ws) => sum + ws.quantity, 0) * p.unitPrice
      })).sort((a, b) => b.value - a.value);
    }

    res.status(200).json({
      success: true,
      data: { topProducts }
    });
  } catch (error) {
    next(error);
  }
};
