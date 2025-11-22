const Warehouse = require('../models/Warehouse');
const Product = require('../models/Product');

// @desc    Get all warehouses
// @route   GET /api/warehouses
// @access  Private
exports.getWarehouses = async (req, res, next) => {
  try {
    const { search, status, page = 1, limit = 10 } = req.query;

    const query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { code: { $regex: search, $options: 'i' } }
      ];
    }

    if (status) {
      query.status = status;
    }

    // Warehouse staff can only see their assigned warehouse
    if (req.user.role === 'warehouse_staff' && req.user.assignedWarehouse) {
      query._id = req.user.assignedWarehouse;
    }

    const warehouses = await Warehouse.find(query)
      .populate('manager', 'name email')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    // Calculate occupancy for each warehouse
    const warehousesWithOccupancy = await Promise.all(
      warehouses.map(async (warehouse) => {
        const products = await Product.find({
          'warehouseStocks.warehouse': warehouse._id,
          status: 'active'
        });

        let totalQuantity = 0;
        products.forEach(product => {
          const ws = product.warehouseStocks.find(
            w => w.warehouse.toString() === warehouse._id.toString()
          );
          if (ws) totalQuantity += ws.quantity;
        });

        const occupancyPercentage = warehouse.capacity > 0
          ? ((totalQuantity / warehouse.capacity) * 100).toFixed(2)
          : 0;

        return {
          ...warehouse.toObject(),
          currentOccupancy: totalQuantity,
          occupancyPercentage: parseFloat(occupancyPercentage),
          productCount: products.length
        };
      })
    );

    const total = await Warehouse.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        warehouses: warehousesWithOccupancy,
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

// @desc    Get single warehouse
// @route   GET /api/warehouses/:id
// @access  Private
exports.getWarehouse = async (req, res, next) => {
  try {
    const warehouse = await Warehouse.findById(req.params.id)
      .populate('manager', 'name email phone');

    if (!warehouse) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Warehouse not found',
          statusCode: 404
        }
      });
    }

    // Calculate occupancy
    const products = await Product.find({
      'warehouseStocks.warehouse': warehouse._id,
      status: 'active'
    }).populate('category', 'name');

    let totalQuantity = 0;
    const productDetails = products.map(product => {
      const ws = product.warehouseStocks.find(
        w => w.warehouse.toString() === warehouse._id.toString()
      );
      const quantity = ws ? ws.quantity : 0;
      totalQuantity += quantity;

      return {
        _id: product._id,
        name: product.name,
        sku: product.sku,
        category: product.category,
        quantity,
        unitPrice: product.unitPrice,
        value: quantity * product.unitPrice
      };
    });

    const occupancyPercentage = warehouse.capacity > 0
      ? ((totalQuantity / warehouse.capacity) * 100).toFixed(2)
      : 0;

    res.status(200).json({
      success: true,
      data: {
        warehouse: {
          ...warehouse.toObject(),
          currentOccupancy: totalQuantity,
          occupancyPercentage: parseFloat(occupancyPercentage),
          productCount: products.length,
          products: productDetails
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create warehouse
// @route   POST /api/warehouses
// @access  Private (Admin)
exports.createWarehouse = async (req, res, next) => {
  try {
    const {
      name,
      code,
      address,
      city,
      state,
      country,
      postalCode,
      phone,
      email,
      manager,
      capacity
    } = req.body;

    const warehouse = await Warehouse.create({
      name,
      code,
      address,
      city,
      state,
      country,
      postalCode,
      phone,
      email,
      manager,
      capacity
    });

    await warehouse.populate('manager', 'name email');

    res.status(201).json({
      success: true,
      message: 'Warehouse created successfully',
      data: { warehouse }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update warehouse
// @route   PUT /api/warehouses/:id
// @access  Private (Admin)
exports.updateWarehouse = async (req, res, next) => {
  try {
    let warehouse = await Warehouse.findById(req.params.id);

    if (!warehouse) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Warehouse not found',
          statusCode: 404
        }
      });
    }

    warehouse = await Warehouse.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('manager', 'name email');

    res.status(200).json({
      success: true,
      message: 'Warehouse updated successfully',
      data: { warehouse }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete warehouse
// @route   DELETE /api/warehouses/:id
// @access  Private (Admin)
exports.deleteWarehouse = async (req, res, next) => {
  try {
    const warehouse = await Warehouse.findById(req.params.id);

    if (!warehouse) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Warehouse not found',
          statusCode: 404
        }
      });
    }

    // Check if warehouse has products
    const productsCount = await Product.countDocuments({
      'warehouseStocks.warehouse': warehouse._id
    });

    if (productsCount > 0) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Cannot delete warehouse with existing products',
          statusCode: 400
        }
      });
    }

    // Soft delete
    warehouse.status = 'inactive';
    await warehouse.save();

    res.status(200).json({
      success: true,
      message: 'Warehouse deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};
