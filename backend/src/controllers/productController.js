const Product = require('../models/Product');
const Category = require('../models/Category');
const { generateSKU } = require('../utils/generateSKU');
const { isLowStock, isOutOfStock, getStockStatus } = require('../utils/stockCalculator');
const path = require('path');
const fs = require('fs').promises;

// @desc    Get all products
// @route   GET /api/products
// @access  Private
exports.getProducts = async (req, res, next) => {
  try {
    const {
      search,
      category,
      warehouse,
      status,
      stockStatus,
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build query
    const query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { sku: { $regex: search, $options: 'i' } },
        { barcode: { $regex: search, $options: 'i' } }
      ];
    }

    if (category) {
      query.category = category;
    }

    if (status) {
      query.status = status;
    }

    if (warehouse) {
      query['warehouseStocks.warehouse'] = warehouse;
    }

    // Warehouse staff can only see products in their warehouse
    if (req.user.role === 'warehouse_staff' && req.user.assignedWarehouse) {
      query['warehouseStocks.warehouse'] = req.user.assignedWarehouse;
    }

    // Execute query
    const products = await Product.find(query)
      .populate('category', 'name')
      .populate('warehouseStocks.warehouse', 'name')
      .sort({ [sortBy]: sortOrder === 'asc' ? 1 : -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    // Filter by stock status if needed
    let filteredProducts = products;
    if (stockStatus) {
      filteredProducts = products.filter(p => {
        const status = getStockStatus(p);
        return status === stockStatus;
      });
    }

    // Add stock status to each product
    const productsWithStatus = filteredProducts.map(p => ({
      ...p.toObject(),
      stockStatus: getStockStatus(p)
    }));

    const total = await Product.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        products: productsWithStatus,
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

// @desc    Get single product
// @route   GET /api/products/:id
// @access  Private
exports.getProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('category', 'name')
      .populate('warehouseStocks.warehouse', 'name code');

    if (!product) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Product not found',
          statusCode: 404
        }
      });
    }

    // Add stock status
    const productWithStatus = {
      ...product.toObject(),
      stockStatus: getStockStatus(product)
    };

    res.status(200).json({
      success: true,
      data: { product: productWithStatus }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create product
// @route   POST /api/products
// @access  Private (Admin, Manager)
exports.createProduct = async (req, res, next) => {
  try {
    console.log('📦 Creating product with data:', req.body);
    console.log('📦 Has file:', !!req.file);
    
    const {
      name,
      description,
      sku,
      barcode,
      category,
      unitPrice,
      unit,
      minStockLevel,
      reorderLevel,
      maxStockLevel,
      warehouseStocks
    } = req.body;

    // Use reorderLevel if minStockLevel is not provided (frontend compatibility)
    const minStock = minStockLevel || reorderLevel || 10;

    // Generate SKU if not provided
    let productSKU = sku;
    if (!productSKU) {
      const categoryDoc = await Category.findById(category);
      productSKU = await generateSKU(categoryDoc?.name || 'GEN', name);
    }

    // Handle image upload
    let image = null;
    if (req.file) {
      image = `/uploads/products/${req.file.filename}`;
    }

    const product = await Product.create({
      name,
      description,
      sku: productSKU,
      barcode,
      category,
      unitPrice: unitPrice || 0,
      unit: unit || 'pcs',
      minStockLevel: minStock,
      maxStockLevel: maxStockLevel || minStock * 5,
      warehouseStocks: warehouseStocks || [],
      image,
      createdBy: req.user.id
    });

    await product.populate('category', 'name');
    await product.populate('warehouseStocks.warehouse', 'name');

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: { product }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private (Admin, Manager)
exports.updateProduct = async (req, res, next) => {
  try {
    let product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Product not found',
          statusCode: 404
        }
      });
    }

    // Handle image upload
    if (req.file) {
      // Delete old image if exists
      if (product.image) {
        const oldImagePath = path.join(__dirname, '../../public', product.image);
        try {
          await fs.unlink(oldImagePath);
        } catch (err) {
          console.error('Error deleting old image:', err);
        }
      }
      req.body.image = `/uploads/products/${req.file.filename}`;
    }

    product = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
      .populate('category', 'name')
      .populate('warehouseStocks.warehouse', 'name');

    res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      data: { product }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private (Admin)
exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Product not found',
          statusCode: 404
        }
      });
    }

    // Soft delete
    product.status = 'inactive';
    await product.save();

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get product stock history
// @route   GET /api/products/:id/stock-history
// @access  Private
exports.getStockHistory = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const StockLedger = require('../models/StockLedger');
    
    const history = await StockLedger.find({ product: req.params.id })
      .populate('warehouse', 'name')
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await StockLedger.countDocuments({ product: req.params.id });

    res.status(200).json({
      success: true,
      data: {
        history,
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
