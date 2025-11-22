const Receipt = require('../models/Receipt');
const Product = require('../models/Product');
const Warehouse = require('../models/Warehouse');
const { generateDocumentNumber } = require('../utils/generateDocumentNumber');
const { logStockMovement } = require('../utils/stockLedgerLogger');

// @desc    Get all receipts
// @route   GET /api/receipts
// @access  Private
exports.getReceipts = async (req, res, next) => {
  try {
    const {
      search,
      warehouse,
      supplier,
      status,
      startDate,
      endDate,
      page = 1,
      limit = 10
    } = req.query;

    const query = {};

    if (search) {
      query.receiptNumber = { $regex: search, $options: 'i' };
    }

    if (warehouse) {
      query.warehouse = warehouse;
    }

    if (supplier) {
      query.supplier = { $regex: supplier, $options: 'i' };
    }

    if (status) {
      query.status = status;
    }

    if (startDate && endDate) {
      query.receiptDate = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    // Warehouse staff can only see their warehouse receipts
    if (req.user.role === 'warehouse_staff' && req.user.assignedWarehouse) {
      query.warehouse = req.user.assignedWarehouse;
    }

    const receipts = await Receipt.find(query)
      .populate('warehouse', 'name code')
      .populate('items.product', 'name sku')
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Receipt.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        receipts,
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

// @desc    Get single receipt
// @route   GET /api/receipts/:id
// @access  Private
exports.getReceipt = async (req, res, next) => {
  try {
    const receipt = await Receipt.findById(req.params.id)
      .populate('warehouse', 'name code address')
      .populate('items.product', 'name sku unit')
      .populate('createdBy', 'name email');

    if (!receipt) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Receipt not found',
          statusCode: 404
        }
      });
    }

    res.status(200).json({
      success: true,
      data: { receipt }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create receipt
// @route   POST /api/receipts
// @access  Private (Admin, Manager, Warehouse Staff)
exports.createReceipt = async (req, res, next) => {
  try {
    const {
      warehouse,
      supplier,
      receiptDate,
      purchaseOrder,
      items,
      notes
    } = req.body;

    // Generate receipt number
    const receiptNumber = await generateDocumentNumber('RCP');

    // Format supplier - handle both string and object formats
    const supplierData = typeof supplier === 'string' 
      ? { name: supplier }
      : supplier;

    // Format items with correct field names
    const formattedItems = items.map(item => ({
      product: item.product,
      quantityOrdered: item.quantity || item.quantityOrdered,
      quantityReceived: item.quantityReceived || 0,
      unitPrice: item.unitPrice || 0,
      totalPrice: (item.quantity || item.quantityOrdered) * (item.unitPrice || 0)
    }));

    // Create receipt
    const receipt = await Receipt.create({
      receiptNumber,
      warehouse,
      supplier: supplierData,
      scheduledDate: receiptDate,
      items: formattedItems,
      notes,
      status: 'waiting',
      createdBy: req.user.id
    });

    await receipt.populate('warehouse', 'name code');
    await receipt.populate('items.product', 'name sku');

    res.status(201).json({
      success: true,
      message: 'Receipt created successfully',
      data: { receipt }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Confirm receipt (update stock)
// @route   POST /api/receipts/:id/confirm
// @access  Private (Admin, Manager, Warehouse Staff)
exports.confirmReceipt = async (req, res, next) => {
  try {
    const receipt = await Receipt.findById(req.params.id);

    if (!receipt) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Receipt not found',
          statusCode: 404
        }
      });
    }

    if (receipt.status === 'done') {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Receipt already confirmed',
          statusCode: 400
        }
      });
    }

    // Update stock for each item
    for (const item of receipt.items) {
      const product = await Product.findById(item.product);
      
      if (!product) continue;

      const receivedQty = item.quantityReceived || item.quantityOrdered;

      // Find warehouse stock or create new entry
      const warehouseStockIndex = product.warehouseStocks.findIndex(
        ws => ws.warehouse.toString() === receipt.warehouse.toString()
      );

      let quantityBefore = 0;
      if (warehouseStockIndex > -1) {
        quantityBefore = product.warehouseStocks[warehouseStockIndex].quantity;
        product.warehouseStocks[warehouseStockIndex].quantity += receivedQty;
      } else {
        product.warehouseStocks.push({
          warehouse: receipt.warehouse,
          quantity: receivedQty
        });
      }

      const quantityAfter = warehouseStockIndex > -1 
        ? product.warehouseStocks[warehouseStockIndex].quantity 
        : receivedQty;

      await product.save();

      // Update item quantityReceived
      item.quantityReceived = receivedQty;

      // Log stock movement
      await logStockMovement({
        product: product._id,
        warehouse: receipt.warehouse,
        movementType: 'receipt',
        referenceNumber: receipt.receiptNumber,
        referenceType: 'Receipt',
        referenceId: receipt._id,
        quantityBefore: quantityBefore,
        quantityChanged: receivedQty,
        quantityAfter: quantityAfter,
        reason: `Receipt ${receipt.receiptNumber} - ${receipt.supplier?.name || receipt.supplier}`,
        performedBy: req.user.id
      });
    }

    // Update receipt status
    receipt.status = 'done';
    receipt.validatedBy = req.user.id;
    receipt.receivedDate = Date.now();
    await receipt.save();

    await receipt.populate('warehouse', 'name code');
    await receipt.populate('items.product', 'name sku');

    res.status(200).json({
      success: true,
      message: 'Receipt confirmed and stock updated',
      data: { receipt }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update receipt
// @route   PUT /api/receipts/:id
// @access  Private (Admin, Manager)
exports.updateReceipt = async (req, res, next) => {
  try {
    let receipt = await Receipt.findById(req.params.id);

    if (!receipt) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Receipt not found',
          statusCode: 404
        }
      });
    }

    if (receipt.status === 'done') {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Cannot update confirmed receipt',
          statusCode: 400
        }
      });
    }

    receipt = await Receipt.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
      .populate('warehouse', 'name code')
      .populate('items.product', 'name sku');

    res.status(200).json({
      success: true,
      message: 'Receipt updated successfully',
      data: { receipt }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete receipt
// @route   DELETE /api/receipts/:id
// @access  Private (Admin)
exports.deleteReceipt = async (req, res, next) => {
  try {
    const receipt = await Receipt.findById(req.params.id);

    if (!receipt) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Receipt not found',
          statusCode: 404
        }
      });
    }

    if (receipt.status === 'done') {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Cannot delete confirmed receipt',
          statusCode: 400
        }
      });
    }

    await receipt.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Receipt deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};
