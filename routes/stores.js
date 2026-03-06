const express = require('express');
const router = express.Router();
const Store = require('../models/Store');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

// @GET /api/stores
router.get('/', async (req, res) => {
  try {
    const { category, search, page = 1, limit = 20 } = req.query;
    const query = { isActive: true };
    if (category) query.category = category;
    if (search) query.name = { $regex: search, $options: 'i' };

    const stores = await Store.find(query)
      .populate('owner', 'name email')
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ success: true, count: stores.length, stores });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @GET /api/stores/:slug
router.get('/:slug', async (req, res) => {
  try {
    const store = await Store.findOne({ slug: req.params.slug }).populate('owner', 'name');
    if (!store) return res.status(404).json({ success: false, message: 'Дэлгүүр олдсонгүй' });
    res.json({ success: true, store });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @POST /api/stores — Seller дэлгүүр нээх
router.post('/', protect, authorize('seller', 'admin'), async (req, res) => {
  try {
    if (req.user.store) {
      return res.status(400).json({ success: false, message: 'Та нэгдсэн дэлгүүртэй байна' });
    }

    const store = await Store.create({ ...req.body, owner: req.user._id });

    // User-д store холбох
    await User.findByIdAndUpdate(req.user._id, { store: store._id });

    res.status(201).json({ success: true, store });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// @PUT /api/stores/:id
router.put('/:id', protect, authorize('seller', 'admin'), async (req, res) => {
  try {
    const store = await Store.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!store) return res.status(404).json({ success: false, message: 'Дэлгүүр олдсонгүй' });
    res.json({ success: true, store });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// @GET /api/stores/:id/stats — Дэлгүүрийн статистик
router.get('/:id/stats', protect, authorize('seller', 'admin'), async (req, res) => {
  try {
    const Order = require('../models/Order');
    const Product = require('../models/Product');

    const [orders, products] = await Promise.all([
      Order.find({ store: req.params.id }),
      Product.find({ store: req.params.id, isActive: true })
    ]);

    const totalRevenue = orders
      .filter(o => o.payment.status === 'paid')
      .reduce((acc, o) => acc + o.total, 0);

    res.json({
      success: true,
      stats: {
        totalOrders: orders.length,
        totalRevenue,
        totalProducts: products.length,
        pendingOrders: orders.filter(o => o.status === 'pending').length
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
