const mongoose = require('mongoose');

const deliveryOrderSchema = new mongoose.Schema({
  deliveryNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  customer: {
    name: {
      type: String,
      required: [true, 'Customer name is required']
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
    quantityPicked: {
      type: Number,
      default: 0,
      min: 0
    },
    quantityPacked: {
      type: Number,
      default: 0,
      min: 0
    },
    quantityDelivered: {
      type: Number,
      default: 0,
      min: 0
    }
  }],
  status: {
    type: String,
    enum: ['draft', 'waiting', 'picking', 'packing', 'ready', 'shipped', 'delivered', 'canceled'],
    default: 'draft'
  },
  orderDate: {
    type: Date,
    default: Date.now
  },
  scheduledDate: Date,
  deliveryDate: Date,
  trackingNumber: String,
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
  pickedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  packedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  deliveredBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

// Indexes
deliveryOrderSchema.index({ deliveryNumber: 1 });
deliveryOrderSchema.index({ warehouse: 1 });
deliveryOrderSchema.index({ status: 1 });
deliveryOrderSchema.index({ createdAt: -1 });

module.exports = mongoose.model('DeliveryOrder', deliveryOrderSchema);
