const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../utils/db');
const { authenticate, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// GET dashboard stats
router.get('/stats', authenticate, requireAdmin, async (req, res) => {
  try {
    const [[{ total_orders }]] = await db.query('SELECT COUNT(*) as total_orders FROM orders');
    const [[{ pending_orders }]] = await db.query('SELECT COUNT(*) as pending_orders FROM orders WHERE status = "pending"');
    const [[{ total_revenue }]] = await db.query('SELECT COALESCE(SUM(amount_paid), 0) as total_revenue FROM payments');
    const [[{ total_customers }]] = await db.query('SELECT COUNT(*) as total_customers FROM users WHERE role = "customer"');
    const [[{ pending_approvals }]] = await db.query('SELECT COUNT(*) as pending_approvals FROM users WHERE status = "pending" AND role = "customer"');
    const [[{ total_products }]] = await db.query('SELECT COUNT(*) as total_products FROM products WHERE is_active = TRUE');
    const [[{ unread_bargains }]] = await db.query('SELECT COUNT(*) as unread_bargains FROM bargain_requests WHERE is_read = FALSE');

    const [low_stock] = await db.query(
      'SELECT id, name, stock_quantity, low_stock_threshold FROM products WHERE stock_quantity <= low_stock_threshold AND is_active = TRUE ORDER BY stock_quantity ASC LIMIT 5'
    );

    const [recent_orders] = await db.query(`
      SELECT o.order_number, o.total_amount, o.status, o.created_at, u.full_name
      FROM orders o JOIN users u ON o.customer_id = u.id
      ORDER BY o.created_at DESC LIMIT 5
    `);

    res.json({
      stats: { total_orders, pending_orders, total_revenue, total_customers, pending_approvals, total_products, unread_bargains },
      low_stock,
      recent_orders
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

// GET all users (admin)
router.get('/users', authenticate, requireAdmin, async (req, res) => {
  try {
    const { status } = req.query;
    let sql = 'SELECT id, full_name, email, phone, location, role, status, created_at FROM users WHERE role = "customer"';
    const params = [];
    if (status) { sql += ' AND status = ?'; params.push(status); }
    sql += ' ORDER BY created_at DESC';
    const [users] = await db.query(sql, params);
    res.json({ users });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// PUT approve/reject user
router.put('/users/:id/status', authenticate, requireAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    if (!['approved', 'rejected'].includes(status)) return res.status(400).json({ error: 'Invalid status' });
    await db.query('UPDATE users SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ message: `User ${status}` });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update user status' });
  }
});

module.exports = router;
