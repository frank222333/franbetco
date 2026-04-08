const express = require('express');
const db = require('../utils/db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// GET cart
router.get('/', authenticate, async (req, res) => {
  try {
    const [items] = await db.query(`
      SELECT ci.id, ci.quantity, ci.product_id,
             p.name, p.price, p.stock_quantity, p.condition_type,
             pi.image_url as primary_image
      FROM cart_items ci
      JOIN products p ON ci.product_id = p.id
      LEFT JOIN product_images pi ON pi.product_id = p.id AND pi.is_primary = TRUE
      WHERE ci.user_id = ?
    `, [req.user.id]);

    const total = items.reduce((sum, i) => sum + (i.price * i.quantity), 0);
    res.json({ items, total });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch cart' });
  }
});

// POST add to cart
router.post('/add', authenticate, async (req, res) => {
  try {
    const { product_id, quantity = 1 } = req.body;

    const [prod] = await db.query('SELECT stock_quantity FROM products WHERE id = ? AND is_active = TRUE', [product_id]);
    if (!prod.length) return res.status(404).json({ error: 'Product not found' });
    if (prod[0].stock_quantity < quantity) return res.status(400).json({ error: 'Insufficient stock' });

    await db.query(
      'INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE quantity = quantity + ?',
      [req.user.id, product_id, quantity, quantity]
    );

    res.json({ message: 'Added to cart' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to add to cart' });
  }
});

// PUT update quantity
router.put('/:itemId', authenticate, async (req, res) => {
  try {
    const { quantity } = req.body;
    if (quantity < 1) {
      await db.query('DELETE FROM cart_items WHERE id = ? AND user_id = ?', [req.params.itemId, req.user.id]);
    } else {
      await db.query('UPDATE cart_items SET quantity = ? WHERE id = ? AND user_id = ?',
        [quantity, req.params.itemId, req.user.id]);
    }
    res.json({ message: 'Cart updated' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update cart' });
  }
});

// DELETE item
router.delete('/:itemId', authenticate, async (req, res) => {
  try {
    await db.query('DELETE FROM cart_items WHERE id = ? AND user_id = ?', [req.params.itemId, req.user.id]);
    res.json({ message: 'Item removed' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to remove item' });
  }
});

// DELETE clear cart
router.delete('/', authenticate, async (req, res) => {
  try {
    await db.query('DELETE FROM cart_items WHERE user_id = ?', [req.user.id]);
    res.json({ message: 'Cart cleared' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to clear cart' });
  }
});

module.exports = router;
