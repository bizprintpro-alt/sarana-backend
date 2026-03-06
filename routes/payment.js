const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const { protect } = require('../middleware/auth');

// QPay token авах
const getQPayToken = async () => {
  const credentials = Buffer.from(
    `${process.env.QPAY_USERNAME}:${process.env.QPAY_PASSWORD}`
  ).toString('base64');

  const res = await fetch(`${process.env.QPAY_URL}/auth/token`, {
    method: 'POST',
    headers: {
      'Authorization': `Basic ${credentials}`,
      'Content-Type': 'application/json'
    }
  });
  const data = await res.json();
  return data.access_token;
};

// @POST /api/payment/qpay/create — QPay invoice үүсгэх
router.post('/qpay/create', protect, async (req, res) => {
  try {
    const { orderId } = req.body;
    const order = await Order.findById(orderId).populate('buyer', 'name email');
    if (!order) return res.status(404).json({ success: false, message: 'Захиалга олдсонгүй' });

    const token = await getQPayToken();

    const invoiceBody = {
      invoice_code: process.env.QPAY_INVOICE_CODE,
      sender_invoice_no: order.orderNumber,
      invoice_receiver_code: order.buyer._id.toString(),
      invoice_description: `Sarana.shop захиалга: ${order.orderNumber}`,
      amount: order.total,
      callback_url: `${process.env.BACKEND_URL}/api/payment/qpay/callback?orderId=${orderId}`
    };

    const qpayRes = await fetch(`${process.env.QPAY_URL}/invoice`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(invoiceBody)
    });

    const qpayData = await qpayRes.json();

    if (!qpayData.invoice_id) {
      return res.status(400).json({ success: false, message: 'QPay invoice үүсгэхэд алдаа гарлаа' });
    }

    // Invoice ID хадгалах
    await Order.findByIdAndUpdate(orderId, {
      'payment.qpayInvoiceId': qpayData.invoice_id,
      'payment.method': 'qpay'
    });

    res.json({
      success: true,
      invoice_id: qpayData.invoice_id,
      qr_text: qpayData.qr_text,
      qr_image: qpayData.qr_image,
      urls: qpayData.urls // bank app deep links
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @POST /api/payment/qpay/callback — QPay буцаан дуудлага
router.post('/qpay/callback', async (req, res) => {
  try {
    const { orderId } = req.query;
    const { payment_status } = req.body;

    if (payment_status === 'PAID') {
      await Order.findByIdAndUpdate(orderId, {
        'payment.status': 'paid',
        'payment.paidAt': new Date(),
        status: 'confirmed'
      });
    }

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @GET /api/payment/qpay/check/:orderId — Төлбөрийн байдал шалгах
router.get('/qpay/check/:orderId', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.orderId);
    if (!order) return res.status(404).json({ success: false, message: 'Захиалга олдсонгүй' });

    const token = await getQPayToken();

    const checkRes = await fetch(`${process.env.QPAY_URL}/payment/check`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ object_type: 'INVOICE', object_id: order.payment.qpayInvoiceId })
    });

    const checkData = await checkRes.json();
    const paid = checkData.count > 0;

    if (paid) {
      await Order.findByIdAndUpdate(order._id, {
        'payment.status': 'paid',
        'payment.paidAt': new Date(),
        status: 'confirmed'
      });
    }

    res.json({ success: true, paid, data: checkData });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
