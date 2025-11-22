const InternalTransfer = require('../models/InternalTransfer');
const Product = require('../models/Product');
const { generateDocumentNumber } = require('../utils/generateDocumentNumber');
const { logStockMovement } = require('../utils/stockLedgerLogger');

// @desc    Get all internal transfers
// @route   GET /api/transfers
// @access  Private
exports.getTransfers = async (req, res, next) => {
  try {
    const {
      search,
      fromWarehouse,
      toWarehouse,
      status,
      startDate,
      endDate,
      page = 1,
      limit = 10
    } = req.query;

    const query = {};

    if (search) {
      query.transferNumber = { $regex: search, $options: 'i' };
    }

    if (fromWarehouse) {
      query.sourceWarehouse = fromWarehouse;
    }

    if (toWarehouse) {
      query.destinationWarehouse = toWarehouse;
    }

    if (status) {
      query.status = status;
    }

    if (startDate && endDate) {
      query.transferDate = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    // Warehouse staff can only see transfers involving their warehouse
    if (req.user.role === 'warehouse_staff' && req.user.assignedWarehouse) {
      query.$or = [
        { sourceWarehouse: req.user.assignedWarehouse },
        { destinationWarehouse: req.user.assignedWarehouse }
      ];
    }

    const transfers = await InternalTransfer.find(query)
      .populate('sourceWarehouse', 'name code')
      .populate('destinationWarehouse', 'name code')
      .populate('items.product', 'name sku')
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await InternalTransfer.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        transfers,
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

// @desc    Get single transfer
// @route   GET /api/transfers/:id
// @access  Private
exports.getTransfer = async (req, res, next) => {
  try {
    const transfer = await InternalTransfer.findById(req.params.id)
      .populate('sourceWarehouse', 'name code address')
      .populate('destinationWarehouse', 'name code address')
      .populate('items.product', 'name sku unit')
      .populate('createdBy', 'name email');

    if (!transfer) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Transfer not found',
          statusCode: 404
        }
      });
    }

    res.status(200).json({
      success: true,
      data: { transfer }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create internal transfer
// @route   POST /api/transfers
// @access  Private (Admin, Manager, Warehouse Staff)
exports.createTransfer = async (req, res, next) => {
  try {
    const {
      sourceWarehouse,
      destinationWarehouse,
      transferDate,
      items,
      notes
    } = req.body;

    if (sourceWarehouse === destinationWarehouse) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Source and destination warehouses cannot be the same',
          statusCode: 400
        }
      });
    }

    // Check stock availability in source warehouse
    for (const item of items) {
      const product = await Product.findById(item.product);
      
      if (!product) {
        return res.status(404).json({
          success: false,
          error: {
            message: `Product ${item.product} not found`,
            statusCode: 404
          }
        });
      }

      const warehouseStock = product.warehouseStocks.find(
        ws => ws.warehouse.toString() === sourceWarehouse.toString()
      );

      if (!warehouseStock || warehouseStock.quantity < item.quantity) {
        return res.status(400).json({
          success: false,
          error: {
            message: `Insufficient stock for product ${product.name} in source warehouse. Available: ${warehouseStock?.quantity || 0}, Requested: ${item.quantity}`,
            statusCode: 400
          }
        });
      }
    }

    // Generate transfer number
    const transferNumber = await generateDocumentNumber('TRF');

    // Create transfer
    const transfer = await InternalTransfer.create({
      transferNumber,
      sourceWarehouse,
      destinationWarehouse,
      scheduledDate: transferDate,
      items,
      notes,
      status: 'scheduled',
      createdBy: req.user.id
    });

    await transfer.populate('sourceWarehouse', 'name code');
    await transfer.populate('destinationWarehouse', 'name code');
    await transfer.populate('items.product', 'name sku');

    res.status(201).json({
      success: true,
      message: 'Transfer created successfully',
      data: { transfer }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Confirm transfer (update stock)
// @route   POST /api/transfers/:id/confirm
// @access  Private (Admin, Manager, Warehouse Staff)
exports.confirmTransfer = async (req, res, next) => {
  try {
    const transfer = await InternalTransfer.findById(req.params.id);

    if (!transfer) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Transfer not found',
          statusCode: 404
        }
      });
    }

    if (transfer.status === 'completed') {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Transfer already completed',
          statusCode: 400
        }
      });
    }

    // Update stock for each item
    for (const item of transfer.items) {
      const product = await Product.findById(item.product);
      
      if (!product) continue;

      // Deduct from source warehouse
      const fromWarehouseIndex = product.warehouseStocks.findIndex(
        ws => ws.warehouse.toString() === transfer.sourceWarehouse.toString()
      );

      if (fromWarehouseIndex === -1) {
        return res.status(400).json({
          success: false,
          error: {
            message: `Product ${product.name} not found in source warehouse`,
            statusCode: 400
          }
        });
      }

      if (product.warehouseStocks[fromWarehouseIndex].quantity < item.quantity) {
        return res.status(400).json({
          success: false,
          error: {
            message: `Insufficient stock for product ${product.name}`,
            statusCode: 400
          }
        });
      }

      const quantityBeforeOut = product.warehouseStocks[fromWarehouseIndex].quantity;
      product.warehouseStocks[fromWarehouseIndex].quantity -= item.quantity;
      const quantityAfterOut = product.warehouseStocks[fromWarehouseIndex].quantity;

      // Log outbound movement
      await logStockMovement({
        product: product._id,
        warehouse: transfer.sourceWarehouse,
        movementType: 'transfer_out',
        referenceNumber: transfer.transferNumber,
        referenceType: 'InternalTransfer',
        referenceId: transfer._id,
        quantityBefore: quantityBeforeOut,
        quantityChanged: -item.quantity,
        quantityAfter: quantityAfterOut,
        reason: `Transfer ${transfer.transferNumber} - Out to ${transfer.destinationWarehouse}`,
        performedBy: req.user.id
      });

      // Add to destination warehouse
      const toWarehouseIndex = product.warehouseStocks.findIndex(
        ws => ws.warehouse.toString() === transfer.destinationWarehouse.toString()
      );

      if (toWarehouseIndex > -1) {
        const quantityBeforeIn = product.warehouseStocks[toWarehouseIndex].quantity;
        product.warehouseStocks[toWarehouseIndex].quantity += item.quantity;
        const quantityAfterIn = product.warehouseStocks[toWarehouseIndex].quantity;
        
        // Log inbound movement
        await logStockMovement({
          product: product._id,
          warehouse: transfer.destinationWarehouse,
          movementType: 'transfer_in',
          referenceNumber: transfer.transferNumber,
          referenceType: 'InternalTransfer',
          referenceId: transfer._id,
          quantityBefore: quantityBeforeIn,
          quantityChanged: item.quantity,
          quantityAfter: quantityAfterIn,
          reason: `Transfer ${transfer.transferNumber} - In from ${transfer.sourceWarehouse}`,
          performedBy: req.user.id
        });
      } else {
        product.warehouseStocks.push({
          warehouse: transfer.destinationWarehouse,
          quantity: item.quantity
        });
        
        // Log inbound movement
        await logStockMovement({
          product: product._id,
          warehouse: transfer.destinationWarehouse,
          movementType: 'transfer_in',
          referenceNumber: transfer.transferNumber,
          referenceType: 'InternalTransfer',
          referenceId: transfer._id,
          quantityBefore: 0,
          quantityChanged: item.quantity,
          quantityAfter: item.quantity,
          reason: `Transfer ${transfer.transferNumber} - In from ${transfer.sourceWarehouse}`,
          performedBy: req.user.id
        });
      }

      await product.save();
    }

    // Update transfer status
    transfer.status = 'completed';
    transfer.receivedBy = req.user.id;
    transfer.receivedDate = Date.now();
    await transfer.save();

    await transfer.populate('sourceWarehouse', 'name code');
    await transfer.populate('destinationWarehouse', 'name code');
    await transfer.populate('items.product', 'name sku');

    res.status(200).json({
      success: true,
      message: 'Transfer confirmed and stock updated',
      data: { transfer }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update transfer
// @route   PUT /api/transfers/:id
// @access  Private (Admin, Manager)
exports.updateTransfer = async (req, res, next) => {
  try {
    let transfer = await InternalTransfer.findById(req.params.id);

    if (!transfer) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Transfer not found',
          statusCode: 404
        }
      });
    }

    if (transfer.status === 'completed') {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Cannot update completed transfer',
          statusCode: 400
        }
      });
    }

    transfer = await InternalTransfer.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
      .populate('sourceWarehouse', 'name code')
      .populate('destinationWarehouse', 'name code')
      .populate('items.product', 'name sku');

    res.status(200).json({
      success: true,
      message: 'Transfer updated successfully',
      data: { transfer }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete transfer
// @route   DELETE /api/transfers/:id
// @access  Private (Admin)
exports.deleteTransfer = async (req, res, next) => {
  try {
    const transfer = await InternalTransfer.findById(req.params.id);

    if (!transfer) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Transfer not found',
          statusCode: 404
        }
      });
    }

    if (transfer.status === 'completed') {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Cannot delete completed transfer',
          statusCode: 400
        }
      });
    }

    await transfer.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Transfer deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};
