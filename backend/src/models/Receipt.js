const mongoose = require('mongoose');

const receiptSchema = new mongoose.Schema({
  receiptNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  supplier: {
    name: {
      type: String,
      required: [true, 'Supplier name is required']
    },
    email: String,
    phone: String,
    address: String
  },
  warehouse: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Warehouse',
    required: [true, 'Warehouse is required']
  },
  items: [{
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },
    quantityOrdered: {
      type: Number,
      required: true,
      min: 1
    },
    quantityReceived: {
      type: Number,
      default: 0,
      min: 0
    },
    unitPrice: {
      type: Number,
      min: 0
    },
    totalPrice: {
      type: Number,
      min: 0
    }
  }],
  status: {
    type: String,
    enum: ['draft', 'waiting', 'ready', 'done', 'canceled'],
    default: 'draft'
  },
  scheduledDate: Date,
  receivedDate: Date,
  notes: String,
  totalAmount: {
    type: Number,
    default: 0,
    min: 0
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  validatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

// Indexes
receiptSchema.index({ receiptNumber: 1 });
receiptSchema.index({ warehouse: 1 });
receiptSchema.index({ status: 1 });
receiptSchema.index({ createdAt: -1 });

// Calculate total amount before saving
receiptSchema.pre('save', function(next) {
  if (this.items && this.items.length > 0) {
    this.totalAmount = this.items.reduce((sum, item) => sum + (item.totalPrice || 0), 0);
  }
  next();
});

module.exports = mongoose.model('Receipt', receiptSchema);
