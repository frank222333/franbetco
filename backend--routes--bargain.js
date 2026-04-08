const express = require('express');
const xss = require('xss');
const db = require('../utils/db');
const { authenticate, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// POST submit bargain request (public)
router.post('/', async (req, res) => {
  try {
    let { customer_name, customer_phone, customer_email, product_id, product_name, proposed_price, original_price, message } = req.body;
    customer_name = xss(customer_name?.trim());
    customer_phone = xss(customer_phone?.trim());
    message = xss(message?.trim() || '');

    if (!customer_name || !customer_phone || !proposed_price) {
      return res.status(400).json({ error: 'Name, phone and proposed price are required' });
    }

    await db.query(
      'INSERT INTO bargain_requests (customer_name, customer_phone, customer_email, product_id, product_name, proposed_price, original_price, message) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [customer_name, customer_phone, customer_email || null, product_id || null, xss(product_name || ''), proposed_price, original_price || null, message]
    );

    res.status(201).json({ message: 'Bargain request submitted! We will contact you shortly.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to submit bargain request' });
  }
});

// GET all bargain requests (admin)
router.get('/', authenticate, requireAdmin, async (req, res) => {
  try {
    const [requests] = await db.query(
      'SELECT * FROM bargain_requests ORDER BY is_read ASC, created_at DESC'
    );
    res.json({ requests });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch bargain requests' });
  }
});

// PUT mark as read + reply (admin)
router.put('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const { admin_reply } = req.body;
    await db.query(
      'UPDATE bargain_requests SET is_read = TRUE, admin_reply = ?, replied_at = NOW() WHERE id = ?',
      [xss(admin_reply || ''), req.params.id]
    );
    res.json({ message: 'Updated' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update bargain request' });
  }
});

module.exports = router;
