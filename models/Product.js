const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Бараанд нэр оруулна уу'],
    trim: true
  },
  description: { type: String },
  price: {
    type: Number,
    required: [true, 'Үнэ оруулна уу'],
    min: [0, 'Үнэ сөрөг байж болохгүй']
  },
  salePrice: { type: Number, default: null },
  images: [String],
  category: { type: String, required: true },
  store: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Store',
    required: true
  },
  stock: { type: Number, default: 0 },
  sold: { type: Number, default: 0 },
  rating: {
    average: { type: Number, default: 0 },
    count: { type: Number, default: 0 }
  },
  reviews: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    rating: { type: Number, min: 1, max: 5 },
    comment: String,
    date: { type: Date, default: Date.now }
  }],
  isActive: { type: Boolean, default: true },
  isFeatured: { type: Boolean, default: false },
  tags: [String],
  createdAt: { type: Date, default: Date.now }
});

// Virtual: хямдралтай эсэх
productSchema.virtual('isOnSale').get(function () {
  return this.salePrice && this.salePrice < this.price;
});

// Virtual: хямдралын хувь
productSchema.virtual('discountPercent').get(function () {
  if (!this.salePrice) return 0;
  return Math.round(((this.price - this.salePrice) / this.price) * 100);
});

module.exports = mongoose.model('Product', productSchema);
