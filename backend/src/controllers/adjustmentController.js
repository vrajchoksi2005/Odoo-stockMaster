const InventoryAdjustment = require('../models/InventoryAdjustment');
const Product = require('../models/Product');
const { generateDocumentNumber } = require('../utils/generateDocumentNumber');
const { logStockMovement } = require('../utils/stockLedgerLogger');

// @desc    Get all inventory adjustments
// @route   GET /api/adjustments
// @access  Private
exports.getAdjustments = async (req, res, next) => {
  try {
    const {
      search,
      warehouse,
      adjustmentType,
      reason,
      startDate,
      endDate,
      page = 1,
      limit = 10
    } = req.query;

    const query = {};

    if (search) {
      query.adjustmentNumber = { $regex: search, $options: 'i' };
    }

    if (warehouse) {
      query.warehouse = warehouse;
    }

    if (adjustmentType) {
      query.adjustmentType = adjustmentType;
    }

    if (reason) {
      query.reason = reason;
    }

    if (startDate && endDate) {
      query.adjustmentDate = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    // Warehouse staff can only see their warehouse adjustments
    if (req.user.role === 'warehouse_staff' && req.user.assignedWarehouse) {
      query.warehouse = req.user.assignedWarehouse;
    }

    const adjustments = await InventoryAdjustment.find(query)
      .populate('warehouse', 'name code')
      .populate('product', 'name sku')
      .populate('createdBy', 'name')
      .populate('approvedBy', 'name')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await InventoryAdjustment.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        adjustments,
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

// @desc    Get single adjustment
// @route   GET /api/adjustments/:id
// @access  Private
exports.getAdjustment = async (req, res, next) => {
  try {
    const adjustment = await InventoryAdjustment.findById(req.params.id)
      .populate('warehouse', 'name code address')
      .populate('product', 'name sku unit')
      .populate('createdBy', 'name email')
      .populate('approvedBy', 'name email');

    if (!adjustment) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Adjustment not found',
          statusCode: 404
        }
      });
    }

    res.status(200).json({
      success: true,
      data: { adjustment }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create inventory adjustment
// @route   POST /api/adjustments
// @access  Private (Admin, Manager)
exports.createAdjustment = async (req, res, next) => {
  try {
    const {
      warehouse,
      product,
      recordedQuantity,
      countedQuantity,
      reason,
      notes
    } = req.body;

    // Validate product exists
    const productDoc = await Product.findById(product);
    if (!productDoc) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Product not found',
          statusCode: 404
        }
      });
    }

    // Check if product exists in warehouse
    let warehouseStockIndex = productDoc.warehouseStocks.findIndex(
      ws => ws.warehouse.toString() === warehouse.toString()
    );

    // If product doesn't exist in warehouse, create entry
    if (warehouseStockIndex === -1) {
      productDoc.warehouseStocks.push({
        warehouse: warehouse,
        quantity: 0
      });
      warehouseStockIndex = productDoc.warehouseStocks.length - 1;
    }

    // Generate adjustment number
    const adjustmentNumber = await generateDocumentNumber('ADJ');

    // Calculate difference
    const difference = countedQuantity - recordedQuantity;

    // Create adjustment
    const adjustment = await InventoryAdjustment.create({
      adjustmentNumber,
      warehouse,
      product,
      recordedQuantity,
      countedQuantity,
      difference,
      reason,
      notes,
      status: 'draft',
      createdBy: req.user.id
    });

    // Auto-approve and update stock immediately
    const currentQuantity = productDoc.warehouseStocks[warehouseStockIndex].quantity;
    const newQuantity = countedQuantity;

    if (newQuantity < 0) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Counted quantity cannot result in negative stock',
          statusCode: 400
        }
      });
    }

    productDoc.warehouseStocks[warehouseStockIndex].quantity = newQuantity;
    await productDoc.save();

    // Log stock movement
    await logStockMovement({
      product: productDoc._id,
      warehouse: warehouse,
      movementType: 'adjustment',
      referenceNumber: adjustmentNumber,
      referenceType: 'InventoryAdjustment',
      referenceId: adjustment._id,
      quantityBefore: currentQuantity,
      quantityChanged: difference,
      quantityAfter: newQuantity,
      reason: `Adjustment ${adjustmentNumber} - ${reason}${notes ? ': ' + notes : ''}`,
      performedBy: req.user.id
    });

    // Update adjustment status to approved
    adjustment.status = 'approved';
    adjustment.approvedBy = req.user.id;
    await adjustment.save();

    await adjustment.populate('warehouse', 'name code');
    await adjustment.populate('product', 'name sku');
    await adjustment.populate('createdBy', 'name');

    res.status(201).json({
      success: true,
      message: 'Adjustment created and stock updated successfully',
      data: { adjustment }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve adjustment (update stock)
// @route   POST /api/adjustments/:id/approve
// @access  Private (Admin, Manager)
exports.approveAdjustment = async (req, res, next) => {
  try {
    const adjustment = await InventoryAdjustment.findById(req.params.id);

    if (!adjustment) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Adjustment not found',
          statusCode: 404
        }
      });
    }

    if (adjustment.status === 'approved') {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Adjustment already approved',
          statusCode: 400
        }
      });
    }

    // Get product
    const product = await Product.findById(adjustment.product);
    
    if (!product) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Product not found',
          statusCode: 404
        }
      });
    }

    const warehouseStockIndex = product.warehouseStocks.findIndex(
      ws => ws.warehouse.toString() === adjustment.warehouse.toString()
    );

    if (warehouseStockIndex === -1) {
      return res.status(400).json({
        success: false,
        error: {
          message: `Product ${product.name} not found in warehouse`,
          statusCode: 400
        }
      });
    }

    const newQuantity = adjustment.countedQuantity;

    if (newQuantity < 0) {
      return res.status(400).json({
        success: false,
        error: {
          message: `Cannot adjust ${product.name} to negative quantity`,
          statusCode: 400
        }
      });
    }

    const currentQuantity = product.warehouseStocks[warehouseStockIndex].quantity;
    product.warehouseStocks[warehouseStockIndex].quantity = newQuantity;
    await product.save();

    // Log stock movement
    await logStockMovement({
      product: product._id,
      warehouse: adjustment.warehouse,
      movementType: 'adjustment',
      referenceNumber: adjustment.adjustmentNumber,
      referenceType: 'InventoryAdjustment',
      referenceId: adjustment._id,
      quantityBefore: currentQuantity,
      quantityChanged: adjustment.difference,
      quantityAfter: newQuantity,
      reason: `Adjustment ${adjustment.adjustmentNumber} - ${adjustment.reason}${adjustment.notes ? ': ' + adjustment.notes : ''}`,
      performedBy: req.user.id
    });

    // Update adjustment status
    adjustment.status = 'approved';
    adjustment.approvedBy = req.user.id;
    await adjustment.save();

    await adjustment.populate('warehouse', 'name code');
    await adjustment.populate('product', 'name sku');

    res.status(200).json({
      success: true,
      message: 'Adjustment approved and stock updated',
      data: { adjustment }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reject adjustment
// @route   POST /api/adjustments/:id/reject
// @access  Private (Admin, Manager)
exports.rejectAdjustment = async (req, res, next) => {
  try {
    const { rejectionReason } = req.body;

    const adjustment = await InventoryAdjustment.findById(req.params.id);

    if (!adjustment) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Adjustment not found',
          statusCode: 404
        }
      });
    }

    if (adjustment.status !== 'draft') {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Only draft adjustments can be rejected',
          statusCode: 400
        }
      });
    }

    adjustment.status = 'rejected';
    adjustment.approvedBy = req.user.id;
    adjustment.rejectionReason = rejectionReason;
    if (adjustment.notes) {
      adjustment.notes = `${adjustment.notes}\n\nRejection Reason: ${rejectionReason}`;
    } else {
      adjustment.notes = `Rejection Reason: ${rejectionReason}`;
    }
    await adjustment.save();

    await adjustment.populate('warehouse', 'name code');
    await adjustment.populate('product', 'name sku');

    res.status(200).json({
      success: true,
      message: 'Adjustment rejected',
      data: { adjustment }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update adjustment
// @route   PUT /api/adjustments/:id
// @access  Private (Admin, Manager)
exports.updateAdjustment = async (req, res, next) => {
  try {
    let adjustment = await InventoryAdjustment.findById(req.params.id);

    if (!adjustment) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Adjustment not found',
          statusCode: 404
        }
      });
    }

    if (adjustment.status !== 'draft') {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Cannot update approved or rejected adjustment',
          statusCode: 400
        }
      });
    }

    adjustment = await InventoryAdjustment.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
      .populate('warehouse', 'name code')
      .populate('product', 'name sku');

    res.status(200).json({
      success: true,
      message: 'Adjustment updated successfully',
      data: { adjustment }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete adjustment
// @route   DELETE /api/adjustments/:id
// @access  Private (Admin)
exports.deleteAdjustment = async (req, res, next) => {
  try {
    const adjustment = await InventoryAdjustment.findById(req.params.id);

    if (!adjustment) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Adjustment not found',
          statusCode: 404
        }
      });
    }

    if (adjustment.status !== 'draft') {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Cannot delete approved or rejected adjustment',
          statusCode: 400
        }
      });
    }

    await adjustment.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Adjustment deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};
