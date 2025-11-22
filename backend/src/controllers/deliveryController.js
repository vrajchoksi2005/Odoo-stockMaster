const DeliveryOrder = require('../models/DeliveryOrder');
const Product = require('../models/Product');
const { generateDocumentNumber } = require('../utils/generateDocumentNumber');
const { logStockMovement } = require('../utils/stockLedgerLogger');

// @desc    Get all delivery orders
// @route   GET /api/deliveries
// @access  Private
exports.getDeliveryOrders = async (req, res, next) => {
  try {
    const {
      search,
      warehouse,
      customer,
      status,
      startDate,
      endDate,
      page = 1,
      limit = 10
    } = req.query;

    const query = {};

    if (search) {
      query.deliveryNumber = { $regex: search, $options: 'i' };
    }

    if (warehouse) {
      query.warehouse = warehouse;
    }

    if (customer) {
      query.customer = { $regex: customer, $options: 'i' };
    }

    if (status) {
      query.status = status;
    }

    if (startDate && endDate) {
      query.deliveryDate = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    // Warehouse staff can only see their warehouse deliveries
    if (req.user.role === 'warehouse_staff' && req.user.assignedWarehouse) {
      query.warehouse = req.user.assignedWarehouse;
    }

    const deliveries = await DeliveryOrder.find(query)
      .populate('warehouse', 'name code')
      .populate('items.product', 'name sku')
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await DeliveryOrder.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        deliveries,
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

// @desc    Get single delivery order
// @route   GET /api/deliveries/:id
// @access  Private
exports.getDeliveryOrder = async (req, res, next) => {
  try {
    const delivery = await DeliveryOrder.findById(req.params.id)
      .populate('warehouse', 'name code address')
      .populate('items.product', 'name sku unit')
      .populate('createdBy', 'name email');

    if (!delivery) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Delivery order not found',
          statusCode: 404
        }
      });
    }

    res.status(200).json({
      success: true,
      data: { delivery }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create delivery order
// @route   POST /api/deliveries
// @access  Private (Admin, Manager, Warehouse Staff)
exports.createDeliveryOrder = async (req, res, next) => {
  try {
    const {
      warehouse,
      customer,
      deliveryDate,
      deliveryAddress,
      salesOrder,
      items,
      notes
    } = req.body;

    // Format customer - handle both string and object formats
    const customerData = typeof customer === 'string' 
      ? { name: customer, address: deliveryAddress }
      : { ...customer, address: deliveryAddress || customer.address };

    // Check stock availability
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
        ws => ws.warehouse.toString() === warehouse
      );

      const requestedQty = item.quantity || item.quantityOrdered;
      if (!warehouseStock || warehouseStock.quantity < requestedQty) {
        return res.status(400).json({
          success: false,
          error: {
            message: `Insufficient stock for product ${product.name}. Available: ${warehouseStock?.quantity || 0}, Requested: ${requestedQty}`,
            statusCode: 400
          }
        });
      }
    }

    // Generate delivery number
    const deliveryNumber = await generateDocumentNumber('DEL');

    // Format items with correct field names
    const formattedItems = items.map(item => ({
      product: item.product,
      quantityOrdered: item.quantity || item.quantityOrdered,
      quantityPicked: 0,
      quantityPacked: 0,
      quantityDelivered: 0
    }));

    // Create delivery order
    const delivery = await DeliveryOrder.create({
      deliveryNumber,
      warehouse,
      customer: customerData,
      scheduledDate: deliveryDate,
      items: formattedItems,
      notes,
      status: 'waiting',
      createdBy: req.user.id
    });

    await delivery.populate('warehouse', 'name code');
    await delivery.populate('items.product', 'name sku');

    res.status(201).json({
      success: true,
      message: 'Delivery order created successfully',
      data: { delivery }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Confirm delivery (update stock)
// @route   POST /api/deliveries/:id/confirm
// @access  Private (Admin, Manager, Warehouse Staff)
exports.confirmDelivery = async (req, res, next) => {
  try {
    const delivery = await DeliveryOrder.findById(req.params.id);

    if (!delivery) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Delivery order not found',
          statusCode: 404
        }
      });
    }

    if (delivery.status === 'shipped' || delivery.status === 'delivered') {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Delivery already confirmed',
          statusCode: 400
        }
      });
    }

    // Update stock for each item
    for (const item of delivery.items) {
      const product = await Product.findById(item.product);
      
      if (!product) continue;

      const deliveredQty = item.quantityOrdered;

      const warehouseStockIndex = product.warehouseStocks.findIndex(
        ws => ws.warehouse.toString() === delivery.warehouse.toString()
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

      if (product.warehouseStocks[warehouseStockIndex].quantity < deliveredQty) {
        return res.status(400).json({
          success: false,
          error: {
            message: `Insufficient stock for product ${product.name}`,
            statusCode: 400
          }
        });
      }

      const quantityBefore = product.warehouseStocks[warehouseStockIndex].quantity;
      product.warehouseStocks[warehouseStockIndex].quantity -= deliveredQty;
      const quantityAfter = product.warehouseStocks[warehouseStockIndex].quantity;
      
      await product.save();

      // Update item quantities
      item.quantityPicked = deliveredQty;
      item.quantityPacked = deliveredQty;
      item.quantityDelivered = deliveredQty;

      // Log stock movement
      await logStockMovement({
        product: product._id,
        warehouse: delivery.warehouse,
        movementType: 'delivery',
        referenceNumber: delivery.deliveryNumber,
        referenceType: 'DeliveryOrder',
        referenceId: delivery._id,
        quantityBefore: quantityBefore,
        quantityChanged: -deliveredQty,
        quantityAfter: quantityAfter,
        reason: `Delivery ${delivery.deliveryNumber} - ${delivery.customer?.name || delivery.customer}`,
        performedBy: req.user.id
      });
    }

    // Update delivery status
    delivery.status = 'shipped';
    delivery.deliveredBy = req.user.id;
    delivery.deliveryDate = Date.now();
    await delivery.save();

    await delivery.populate('warehouse', 'name code');
    await delivery.populate('items.product', 'name sku');

    res.status(200).json({
      success: true,
      message: 'Delivery confirmed and stock updated',
      data: { delivery }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update delivery order
// @route   PUT /api/deliveries/:id
// @access  Private (Admin, Manager)
exports.updateDeliveryOrder = async (req, res, next) => {
  try {
    let delivery = await DeliveryOrder.findById(req.params.id);

    if (!delivery) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Delivery order not found',
          statusCode: 404
        }
      });
    }

    if (delivery.status === 'shipped' || delivery.status === 'delivered') {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Cannot update confirmed delivery',
          statusCode: 400
        }
      });
    }

    delivery = await DeliveryOrder.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
      .populate('warehouse', 'name code')
      .populate('items.product', 'name sku');

    res.status(200).json({
      success: true,
      message: 'Delivery order updated successfully',
      data: { delivery }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete delivery order
// @route   DELETE /api/deliveries/:id
// @access  Private (Admin)
exports.deleteDeliveryOrder = async (req, res, next) => {
  try {
    const delivery = await DeliveryOrder.findById(req.params.id);

    if (!delivery) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Delivery order not found',
          statusCode: 404
        }
      });
    }

    if (delivery.status === 'shipped' || delivery.status === 'delivered') {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Cannot delete confirmed delivery',
          statusCode: 400
        }
      });
    }

    await delivery.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Delivery order deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};
