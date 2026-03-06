const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const { protect, authorize } = require('../middleware/auth');

// @GET /api/products — Бүх бараа (filter, search, pagination)
router.get('/', async (req, res) => {
  try {
    const { category, store, search, minPrice, maxPrice, page = 1, limit = 20, sort = '-createdAt' } = req.query;

    const query = { isActive: true };
    if (category) query.category = category;
    if (store) query.store = store;
    if (search) query.name = { $regex: search, $options: 'i' };
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    const total = await Product.countDocuments(query);
    const products = await Product.find(query)
      .populate('store', 'name slug logo')
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({
      success: true,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
      products
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @GET /api/products/:id
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('store', 'name slug logo rating')
      .populate('reviews.user', 'name avatar');
    if (!product) return res.status(404).json({ success: false, message: 'Бараа олдсонгүй' });
    res.json({ success: true, product });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @POST /api/products — Seller бараа нэмэх
router.post('/', protect, authorize('seller', 'admin'), async (req, res) => {
  try {
    const product = await Product.create({ ...req.body, store: req.user.store });
    res.status(201).json({ success: true, product });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// @PUT /api/products/:id
router.put('/:id', protect, authorize('seller', 'admin'), async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!product) return res.status(404).json({ success: false, message: 'Бараа олдсонгүй' });
    res.json({ success: true, product });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// @DELETE /api/products/:id
router.delete('/:id', protect, authorize('seller', 'admin'), async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, { isActive: false });
    if (!product) return res.status(404).json({ success: false, message: 'Бараа олдсонгүй' });
    res.json({ success: true, message: 'Бараа устгагдлаа' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @POST /api/products/:id/review — Үнэлгээ өгөх
router.post('/:id/review', protect, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Бараа олдсонгүй' });

    const { rating, comment } = req.body;
    product.reviews.push({ user: req.user._id, rating, comment });

    // Rating дундаж шинэчлэх
    const total = product.reviews.reduce((acc, r) => acc + r.rating, 0);
    product.rating.average = (total / product.reviews.length).toFixed(1);
    product.rating.count = product.reviews.length;

    await product.save();
    res.status(201).json({ success: true, message: 'Үнэлгээ нэмэгдлээ' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
