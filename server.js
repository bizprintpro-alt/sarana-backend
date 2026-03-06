const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

dotenv.config();
connectDB();

const app = express();

// ── Middleware ──────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// CORS
app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
  credentials: true
}));

// Rate limit — 100 хүсэлт / 15 минут
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { success: false, message: 'Хэт олон хүсэлт. 15 минутаас хойш дахин оролдоно уу.' }
});
app.use('/api/', limiter);

// Static files (зураг гэх мэт)
app.use('/uploads', express.static('uploads'));

// ── Routes ─────────────────────────────────────────
app.use('/api/auth',     require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/orders',   require('./routes/orders'));
app.use('/api/stores',   require('./routes/stores'));
app.use('/api/payment',  require('./routes/payment'));

// ── Health check ────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: '🛍️ Sarana.shop API ажиллаж байна',
    version: '1.0.0',
    endpoints: {
      auth:     '/api/auth',
      products: '/api/products',
      orders:   '/api/orders',
      stores:   '/api/stores',
      payment:  '/api/payment'
    }
  });
});

// ── 404 handler ─────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route олдсонгүй: ${req.originalUrl}` });
});

// ── Error handler ───────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: 'Серверийн алдаа гарлаа' });
});

// ── Start ───────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Sarana.shop сервер ${PORT} порт дээр ажиллаж байна`);
  console.log(`📌 http://localhost:${PORT}`);
});
