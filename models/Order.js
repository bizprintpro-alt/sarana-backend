const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  orderNumber: {
    type: String,
    unique: true
  },
  buyer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  store: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Store',
    required: true
  },
  items: [{
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    name: String,
    price: Number,
    quantity: { type: Number, default: 1 },
    image: String
  }],
  subtotal: Number,
  deliveryFee: { type: Number, default: 3000 },
  total: Number,
  // Delivery
  delivery: {
    address: {
      city: String,
      district: String,
      khoroo: String,
      detail: String
    },
    driver: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    status: {
      type: String,
      enum: ['pending', 'picked_up', 'on_the_way', 'delivered'],
      default: 'pending'
    },
    estimatedTime: String,
    deliveredAt: Date
  },
  // Payment
  payment: {
    method: {
      type: String,
      enum: ['qpay', 'socialpay', 'cash'],
      default: 'qpay'
    },
    status: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending'
    },
    qpayInvoiceId: String,
    paidAt: Date
  },
  // Order status
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'preparing', 'shipped', 'delivered', 'cancelled'],
    default: 'pending'
  },
  notes: String,
  createdAt: { type: Date, default: Date.now }
});

// Order number auto-generate
orderSchema.pre('save', function (next) {
  if (!this.orderNumber) {
    const date = new Date();
    const ymd = `${date.getFullYear()}${String(date.getMonth()+1).padStart(2,'0')}${String(date.getDate()).padStart(2,'0')}`;
    const rand = Math.floor(Math.random() * 9000) + 1000;
    this.orderNumber = `SR-${ymd}-${rand}`;
  }
  next();
});

module.exports = mongoose.model('Order', orderSchema);
