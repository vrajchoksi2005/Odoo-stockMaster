const mongoose = require('mongoose');

const stockLedgerSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  warehouse: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Warehouse',
    required: true
  },
  movementType: {
    type: String,
    enum: ['receipt', 'delivery', 'transfer_in', 'transfer_out', 'adjustment'],
    required: true
  },
  referenceNumber: {
    type: String,
    required: true
  },
  referenceType: {
    type: String,
    enum: ['Receipt', 'DeliveryOrder', 'InternalTransfer', 'InventoryAdjustment'],
    required: true
  },
  referenceId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },
  quantityBefore: {
    type: Number,
    required: true,
    min: 0
  },
  quantityChanged: {
    type: Number,
    required: true
  },
  quantityAfter: {
    type: Number,
    required: true,
    min: 0
  },
  reason: String,
  performedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Indexes
stockLedgerSchema.index({ product: 1 });
stockLedgerSchema.index({ warehouse: 1 });
stockLedgerSchema.index({ movementType: 1 });
stockLedgerSchema.index({ referenceNumber: 1 });
stockLedgerSchema.index({ createdAt: -1 });

module.exports = mongoose.model('StockLedger', stockLedgerSchema);
