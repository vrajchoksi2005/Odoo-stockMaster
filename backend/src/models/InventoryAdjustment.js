const mongoose = require('mongoose');

const inventoryAdjustmentSchema = new mongoose.Schema({
  adjustmentNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  warehouse: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Warehouse',
    required: [true, 'Warehouse is required']
  },
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: [true, 'Product is required']
  },
  recordedQuantity: {
    type: Number,
    required: true,
    min: 0
  },
  countedQuantity: {
    type: Number,
    required: true,
    min: 0
  },
  difference: {
    type: Number,
    required: true
  },
  reason: {
    type: String,
    enum: ['damaged', 'expired', 'theft', 'found', 'recount', 'other'],
    required: [true, 'Reason is required']
  },
  notes: String,
  status: {
    type: String,
    enum: ['draft', 'approved', 'rejected'],
    default: 'draft'
  },
  rejectionReason: String,
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

// Indexes
inventoryAdjustmentSchema.index({ adjustmentNumber: 1 });
inventoryAdjustmentSchema.index({ warehouse: 1 });
inventoryAdjustmentSchema.index({ product: 1 });
inventoryAdjustmentSchema.index({ status: 1 });
inventoryAdjustmentSchema.index({ createdAt: -1 });

// Calculate difference before saving
inventoryAdjustmentSchema.pre('save', function(next) {
  this.difference = this.countedQuantity - this.recordedQuantity;
  next();
});

module.exports = mongoose.model('InventoryAdjustment', inventoryAdjustmentSchema);
