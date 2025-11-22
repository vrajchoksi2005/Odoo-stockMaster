const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true
  },
  sku: {
    type: String,
    required: [true, 'SKU is required'],
    unique: true,
    uppercase: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: [true, 'Category is required']
  },
  unit: {
    type: String,
    enum: ['pcs', 'kg', 'ltr', 'box', 'm', 'unit'],
    default: 'pcs'
  },
  unitPrice: {
    type: Number,
    default: 0,
    min: 0
  },
  image: {
    type: String
  },
  minStockLevel: {
    type: Number,
    default: 10,
    min: 0
  },
  maxStockLevel: {
    type: Number,
    default: 100,
    min: 0
  },
  totalStock: {
    type: Number,
    default: 0,
    min: 0
  },
  warehouseStocks: [{
    warehouse: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Warehouse',
      required: true
    },
    quantity: {
      type: Number,
      default: 0,
      min: 0
    },
    updatedAt: {
      type: Date,
      default: Date.now
    }
  }],
  status: {
    type: String,
    enum: ['active', 'inactive'],
    default: 'active'
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

// Indexes
productSchema.index({ sku: 1 });
productSchema.index({ name: 'text' });
productSchema.index({ category: 1 });
productSchema.index({ currentStock: 1 });

// Virtual for stock status
productSchema.virtual('stockStatus').get(function() {
  if (this.totalStock === 0) return 'out-of-stock';
  if (this.totalStock <= this.minStockLevel) return 'low-stock';
  return 'in-stock';
});

// Virtual for low stock flag
productSchema.virtual('isLowStock').get(function() {
  return this.totalStock <= this.minStockLevel;
});

// Ensure virtuals are included in JSON
productSchema.set('toJSON', { virtuals: true });
productSchema.set('toObject', { virtuals: true });

// Method to update total stock
productSchema.methods.updateStock = async function() {
  this.totalStock = this.warehouseStocks.reduce((total, ws) => total + ws.quantity, 0);
  await this.save();
};

module.exports = mongoose.model('Product', productSchema);
