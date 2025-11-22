const mongoose = require('mongoose');

const internalTransferSchema = new mongoose.Schema({
  transferNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  sourceWarehouse: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Warehouse',
    required: [true, 'Source warehouse is required']
  },
  destinationWarehouse: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Warehouse',
    required: [true, 'Destination warehouse is required']
  },
  items: [{
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },
    quantity: {
      type: Number,
      required: true,
      min: 1
    },
    sourceRack: String,
    destinationRack: String
  }],
  status: {
    type: String,
    enum: ['draft', 'scheduled', 'in_transit', 'completed', 'canceled'],
    default: 'draft'
  },
  scheduledDate: Date,
  transferDate: Date,
  receivedDate: Date,
  notes: String,
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  receivedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

// Indexes
internalTransferSchema.index({ transferNumber: 1 });
internalTransferSchema.index({ sourceWarehouse: 1 });
internalTransferSchema.index({ destinationWarehouse: 1 });
internalTransferSchema.index({ status: 1 });
internalTransferSchema.index({ createdAt: -1 });

module.exports = mongoose.model('InternalTransfer', internalTransferSchema);
