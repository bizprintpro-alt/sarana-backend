const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Нэр оруулна уу'],
    trim: true,
    maxlength: [100, 'Нэр 100 тэмдэгтээс ихгүй байна']
  },
  email: {
    type: String,
    required: [true, 'И-мэйл оруулна уу'],
    unique: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'И-мэйл буруу байна']
  },
  phone: {
    type: String,
    match: [/^[0-9]{8}$/, 'Утасны дугаар 8 оронтой байна']
  },
  password: {
    type: String,
    required: [true, 'Нууц үг оруулна уу'],
    minlength: [6, 'Нууц үг хамгийн багадаа 6 тэмдэгт'],
    select: false
  },
  role: {
    type: String,
    enum: ['buyer', 'seller', 'delivery', 'admin'],
    default: 'buyer'
  },
  avatar: {
    type: String,
    default: null
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  // Seller-specific
  store: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Store',
    default: null
  },
  // Wallet
  wallet: {
    balance: { type: Number, default: 0 },
    transactions: [{
      type: { type: String, enum: ['credit', 'debit'] },
      amount: Number,
      description: String,
      date: { type: Date, default: Date.now }
    }]
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Нууц үг хадгалахдаа hash хийх
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Нууц үг шалгах
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
