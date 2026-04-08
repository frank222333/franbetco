const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../utils/db');
const { authenticate, requireAdmin } = require('../middleware/auth');

const router = express.Router();

function generateOrderNumber() {
  const now = new Date();
  const ts = `${now.getFullYear()}${String(now.getMonth()+1).padStart(2,'0')}${String(now.getDate()).padStart(2,'0')}`;
  return `FRB-${ts}-${Math.floor(Math.random()*9000)+1000}`;
}

// POST place order (customer)
router.post('/', authenticate, async (req, res) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const { delivery_address, delivery_phone, notes } = req.body;

    const [cartItems] = await conn.query(`
      SELECT ci.quantity, ci.product_id, p.price, p.stock_quantity, p.name
      FROM cart_items ci JOIN products p ON ci.product_id = p.id
      WHERE ci.user_id = ?
    `, [req.user.id]);

    if (!cartItems.length) return res.status(400).json({ error: 'Cart is empty' });

    // Check stock
    for (const item of cartItems) {
      if (item.stock_quantity < item.quantity) {
        await conn.rollback();
        return res.status(400).json({ error: `Insufficient stock for ${item.name}` });
      }
    }

    const total = cartItems.reduce((s, i) => s + i.price * i.quantity, 0);
    const orderNumber = generateOrderNumber();

    const [orderResult] = await conn.query(
      'INSERT INTO orders (order_number, customer_id, delivery_address, delivery_phone, notes, total_amount) VALUES (?, ?, ?, ?, ?, ?)',
      [orderNumber, req.user.id, delivery_address, delivery_phone || req.user.phone, notes, total]
    );
    const orderId = orderResult.insertId;

    for (const item of cartItems) {
      await conn.query(
        'INSERT INTO order_items (order_id, product_id, quantity, unit_price, subtotal) VALUES (?, ?, ?, ?, ?)',
        [orderId, item.product_id, item.quantity, item.price, item.price * item.quantity]
      );
      await conn.query(
        'UPDATE products SET stock_quantity = stock_quantity - ? WHERE id = ?',
        [item.quantity, item.product_id]
      );
    }

    await conn.query('DELETE FROM cart_items WHERE user_id = ?', [req.user.id]);
    await conn.commit();

    res.status(201).json({ message: 'Order placed successfully', orderNumber, orderId });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ error: 'Failed to place order' });
  } finally {
    conn.release();
  }
});

// GET customer orders
router.get('/my', authenticate, async (req, res) => {
  try {
    const [orders] = await db.query(`
      SELECT o.*, p.payment_method, p.paid_at
      FROM orders o
      LEFT JOIN payments p ON p.order_id = o.id
      WHERE o.customer_id = ?
      ORDER BY o.created_at DESC
    `, [req.user.id]);

    for (const order of orders) {
      const [items] = await db.query(`
        SELECT oi.*, p.name as product_name, pi.image_url
        FROM order_items oi
        JOIN products p ON oi.product_id = p.id
        LEFT JOIN product_images pi ON pi.product_id = p.id AND pi.is_primary = TRUE
        WHERE oi.order_id = ?
      `, [order.id]);
      order.items = items;
    }

    res.json({ orders });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

// GET single order with receipt
router.get('/:id', authenticate, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT o.*, u.full_name, u.email, u.phone, u.location,
             p.payment_method, p.mobile_money_provider, p.transaction_reference,
             p.amount_paid, p.paid_at, p.notes as payment_notes
      FROM orders o
      JOIN users u ON o.customer_id = u.id
      LEFT JOIN payments p ON p.order_id = o.id
      WHERE o.id = ?
    `, [req.params.id]);

    if (!rows.length) return res.status(404).json({ error: 'Order not found' });
    const order = rows[0];

    if (req.user.role !== 'admin' && order.customer_id !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const [items] = await db.query(`
      SELECT oi.*, p.name as product_name
      FROM order_items oi JOIN products p ON oi.product_id = p.id
      WHERE oi.order_id = ?
    `, [req.params.id]);
    order.items = items;

    res.json({ order });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch order' });
  }
});

// --- ADMIN ROUTES ---

// GET all orders (admin)
router.get('/', authenticate, requireAdmin, async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    let sql = `
      SELECT o.*, u.full_name, u.email, u.phone,
             p.payment_method, p.paid_at
      FROM orders o
      JOIN users u ON o.customer_id = u.id
      LEFT JOIN payments p ON p.order_id = o.id
    `;
    const params = [];
    if (status) { sql += ' WHERE o.status = ?'; params.push(status); }
    sql += ' ORDER BY o.created_at DESC';
    const offset = (Number(page)-1) * Number(limit);
    sql += ` LIMIT ${Number(limit)} OFFSET ${offset}`;

    const [orders] = await db.query(sql, params);
    res.json({ orders });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

// PUT update order status (admin)
router.put('/:id/status', authenticate, requireAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending','processing','dispatched','delivered','paid','cancelled'];
    if (!validStatuses.includes(status)) return res.status(400).json({ error: 'Invalid status' });

    await db.query('UPDATE orders SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ message: 'Order status updated' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update status' });
  }
});

// POST record payment (admin)
router.post('/:id/payment', authenticate, requireAdmin, async (req, res) => {
  try {
    const { payment_method, mobile_money_provider, transaction_reference, amount_paid, notes } = req.body;

    const [order] = await db.query('SELECT * FROM orders WHERE id = ?', [req.params.id]);
    if (!order.length) return res.status(404).json({ error: 'Order not found' });

    const [existing] = await db.query('SELECT id FROM payments WHERE order_id = ?', [req.params.id]);
    if (existing.length) {
      await db.query(
        'UPDATE payments SET payment_method=?, mobile_money_provider=?, transaction_reference=?, amount_paid=?, notes=? WHERE order_id=?',
        [payment_method, mobile_money_provider || null, transaction_reference || null, amount_paid, notes || null, req.params.id]
      );
    } else {
      await db.query(
        'INSERT INTO payments (order_id, payment_method, mobile_money_provider, transaction_reference, amount_paid, recorded_by, notes) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [req.params.id, payment_method, mobile_money_provider || null, transaction_reference || null, amount_paid, req.user.id, notes || null]
      );
    }

    await db.query('UPDATE orders SET status = "paid" WHERE id = ?', [req.params.id]);
    res.json({ message: 'Payment recorded successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to record payment' });
  }
});

module.exports = router;
