const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Product = require('../models/Product');
const { protect, authorize } = require('../middleware/auth');

// @GET /api/orders — Өөрийн захиалгууд
router.get('/', protect, async (req, res) => {
  try {
    let query = {};

    if (req.user.role === 'buyer') query.buyer = req.user._id;
    else if (req.user.role === 'seller') query.store = req.user.store;
    else if (req.user.role === 'delivery') query['delivery.driver'] = req.user._id;
    // admin: бүгдийг харна

    const orders = await Order.find(query)
      .populate('buyer', 'name phone')
      .populate('store', 'name')
      .populate('items.product', 'name images')
      .sort('-createdAt');

    res.json({ success: true, count: orders.length, orders });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @GET /api/orders/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('buyer', 'name email phone')
      .populate('store', 'name logo')
      .populate('delivery.driver', 'name phone')
      .populate('items.product', 'name images');

    if (!order) return res.status(404).json({ success: false, message: 'Захиалга олдсонгүй' });
    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @POST /api/orders — Захиалга үүсгэх
router.post('/', protect, async (req, res) => {
  try {
    const { items, store, delivery, payment, notes } = req.body;

    // Нийт үнэ тооцох
    let subtotal = 0;
    const enrichedItems = [];

    for (const item of items) {
      const product = await Product.findById(item.product);
      if (!product || !product.isActive) {
        return res.status(400).json({ success: false, message: `Бараа олдсонгүй: ${item.product}` });
      }
      if (product.stock < item.quantity) {
        return res.status(400).json({ success: false, message: `${product.name} нөөц хүрэлцэхгүй` });
      }
      const price = product.salePrice || product.price;
      subtotal += price * item.quantity;
      enrichedItems.push({ product: product._id, name: product.name, price, quantity: item.quantity, image: product.images[0] });

      // Нөөц хасах
      await Product.findByIdAndUpdate(product._id, { $inc: { stock: -item.quantity, sold: item.quantity } });
    }

    const deliveryFee = 3000;
    const total = subtotal + deliveryFee;

    const order = await Order.create({
      buyer: req.user._id,
      store,
      items: enrichedItems,
      subtotal,
      deliveryFee,
      total,
      delivery,
      payment,
      notes
    });

    res.status(201).json({ success: true, order });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// @PUT /api/orders/:id/status — Статус шинэчлэх
router.put('/:id/status', protect, authorize('seller', 'admin', 'delivery'), async (req, res) => {
  try {
    const { status, deliveryStatus } = req.body;
    const update = {};

    if (status) update.status = status;
    if (deliveryStatus) update['delivery.status'] = deliveryStatus;
    if (deliveryStatus === 'delivered') {
      update['delivery.deliveredAt'] = new Date();
      update['payment.status'] = 'paid';
    }

    const order = await Order.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!order) return res.status(404).json({ success: false, message: 'Захиалга олдсонгүй' });

    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @PUT /api/orders/:id/assign-driver — Жолооч томилох
router.put('/:id/assign-driver', protect, authorize('admin'), async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { 'delivery.driver': req.body.driverId, 'delivery.status': 'picked_up' },
      { new: true }
    ).populate('delivery.driver', 'name phone');
    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
