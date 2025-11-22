const StockLedger = require('../models/StockLedger');

// @desc    Get stock ledger entries
// @route   GET /api/stock-ledger
// @access  Private
exports.getStockLedger = async (req, res, next) => {
  try {
    const {
      product,
      warehouse,
      movementType,
      startDate,
      endDate,
      page = 1,
      limit = 20
    } = req.query;

    const query = {};

    if (product) {
      query.product = product;
    }

    if (warehouse) {
      query.warehouse = warehouse;
    }

    if (movementType) {
      query.movementType = movementType;
    }

    if (startDate && endDate) {
      query.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    // Warehouse staff can only see their warehouse movements
    if (req.user.role === 'warehouse_staff' && req.user.assignedWarehouse) {
      query.warehouse = req.user.assignedWarehouse;
    }

    const entries = await StockLedger.find(query)
      .populate('product', 'name sku')
      .populate('warehouse', 'name code')
      .populate('performedBy', 'name')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await StockLedger.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        entries,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get stock ledger entry
// @route   GET /api/stock-ledger/:id
// @access  Private
exports.getStockLedgerEntry = async (req, res, next) => {
  try {
    const entry = await StockLedger.findById(req.params.id)
      .populate('product', 'name sku unit')
      .populate('warehouse', 'name code address')
      .populate('performedBy', 'name email');

    if (!entry) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Stock ledger entry not found',
          statusCode: 404
        }
      });
    }

    res.status(200).json({
      success: true,
      data: { entry }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get stock ledger statistics
// @route   GET /api/stock-ledger/stats
// @access  Private
exports.getStockLedgerStats = async (req, res, next) => {
  try {
    const { startDate, endDate, warehouse } = req.query;

    const query = {};

    if (startDate && endDate) {
      query.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    if (warehouse) {
      query.warehouse = warehouse;
    }

    // Warehouse staff can only see their warehouse stats
    if (req.user.role === 'warehouse_staff' && req.user.assignedWarehouse) {
      query.warehouse = req.user.assignedWarehouse;
    }

    const stats = await StockLedger.aggregate([
      { $match: query },
      {
        $group: {
          _id: '$movementType',
          totalQuantity: { $sum: { $abs: '$quantity' } },
          count: { $sum: 1 }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: { stats }
    });
  } catch (error) {
    next(error);
  }
};
