const mongoose = require('mongoose');

const storeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Дэлгүүрийн нэр оруулна уу'],
    trim: true,
    maxlength: [100, 'Нэр 100 тэмдэгтээс ихгүй байна']
  },
  slug: {
    type: String,
    unique: true,
    lowercase: true
  },
  description: {
    type: String,
    maxlength: [500, 'Тайлбар 500 тэмдэгтээс ихгүй байна']
  },
  logo: String,
  banner: String,
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  category: {
    type: String,
    enum: ['food', 'fashion', 'electronics', 'beauty', 'home', 'sports', 'other'],
    default: 'other'
  },
  address: {
    city: String,
    district: String,
    khoroo: String,
    detail: String
  },
  contact: {
    phone: String,
    email: String,
    social: {
      facebook: String,
      instagram: String
    }
  },
  rating: {
    average: { type: Number, default: 0 },
    count: { type: Number, default: 0 }
  },
  isActive: { type: Boolean, default: true },
  isVerified: { type: Boolean, default: false },
  // Referral link
  referralCode: { type: String, unique: true },
  // Commission
  commissionRate: { type: Number, default: 5 }, // %
  // Revenue
  totalRevenue: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

// Slug auto-generate
storeSchema.pre('save', function (next) {
  if (!this.slug) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
  }
  if (!this.referralCode) {
    this.referralCode = Math.random().toString(36).substring(2, 8).toUpperCase();
  }
  next();
});

module.exports = mongoose.model('Store', storeSchema);
