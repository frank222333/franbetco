const express = require('express');
const db = require('../utils/db');
const { authenticate } = require('../middleware/auth');
const { generateReceiptHTML } = require('../utils/receipt');

const router = express.Router();

router.get('/:orderId', authenticate, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT o.*, u.full_name, u.email, u.phone, u.location,
             p.payment_method, p.mobile_money_provider, p.transaction_reference,
             p.amount_paid, p.paid_at
      FROM orders o
      JOIN users u ON o.customer_id = u.id
      LEFT JOIN payments p ON p.order_id = o.id
      WHERE o.id = ?
    `, [req.params.orderId]);

    if (!rows.length) return res.status(404).json({ error: 'Order not found' });
    const order = rows[0];

    if (req.user.role !== 'admin' && order.customer_id !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    if (order.status !== 'paid') {
      return res.status(400).json({ error: 'Receipt only available for paid orders' });
    }

    const [items] = await db.query(`
      SELECT oi.*, p.name as product_name
      FROM order_items oi JOIN products p ON oi.product_id = p.id
      WHERE oi.order_id = ?
    `, [req.params.orderId]);

    order.items = items;
    const html = generateReceiptHTML(order);

    res.setHeader('Content-Type', 'text/html');
    res.send(html);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to generate receipt' });
  }
});

module.exports = router;
