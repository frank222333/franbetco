const express = require('express');
const xss = require('xss');
const db = require('../utils/db');
const { authenticate, requireAdmin } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '../uploads/products');
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `product_${Date.now()}${ext}`);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) return cb(new Error('Only images allowed'));
    cb(null, true);
  }
});

// GET all products (with filters)
router.get('/', async (req, res) => {
  try {
    const { category, condition, search, min_price, max_price, page = 1, limit = 12 } = req.query;
    let sql = `
      SELECT p.*, c.name as category_name, c.slug as category_slug,
             pi.image_url as primary_image
      FROM products p
      JOIN categories c ON p.category_id = c.id
      LEFT JOIN product_images pi ON pi.product_id = p.id AND pi.is_primary = TRUE
      WHERE p.is_active = TRUE
    `;
    const params = [];

    if (category) { sql += ' AND c.slug = ?'; params.push(category); }
    if (condition) { sql += ' AND p.condition_type = ?'; params.push(condition); }
    if (search) { sql += ' AND (p.name LIKE ? OR p.description LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }
    if (min_price) { sql += ' AND p.price >= ?'; params.push(Number(min_price)); }
    if (max_price) { sql += ' AND p.price <= ?'; params.push(Number(max_price)); }

    sql += ' ORDER BY p.created_at DESC';

    const offset = (Number(page) - 1) * Number(limit);
    sql += ` LIMIT ${Number(limit)} OFFSET ${offset}`;

    const [products] = await db.query(sql, params);
    res.json({ products });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// GET single product
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT p.*, c.name as category_name, c.slug as category_slug
      FROM products p JOIN categories c ON p.category_id = c.id
      WHERE p.id = ? AND p.is_active = TRUE
    `, [req.params.id]);

    if (!rows.length) return res.status(404).json({ error: 'Product not found' });

    const [images] = await db.query('SELECT * FROM product_images WHERE product_id = ?', [req.params.id]);
    rows[0].images = images;
    res.json({ product: rows[0] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch product' });
  }
});

// POST create product (admin)
router.post('/', authenticate, requireAdmin, upload.array('images', 5), async (req, res) => {
  try {
    const { name, category_id, condition_type, price, description, stock_quantity, low_stock_threshold } = req.body;
    const [result] = await db.query(
      'INSERT INTO products (name, category_id, condition_type, price, description, stock_quantity, low_stock_threshold) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [xss(name), category_id, condition_type, price, xss(description), stock_quantity || 0, low_stock_threshold || 5]
    );

    const productId = result.insertId;
    if (req.files?.length) {
      for (let i = 0; i < req.files.length; i++) {
        const imageUrl = `/uploads/products/${req.files[i].filename}`;
        await db.query('INSERT INTO product_images (product_id, image_url, is_primary) VALUES (?, ?, ?)',
          [productId, imageUrl, i === 0]);
      }
    }

    res.status(201).json({ message: 'Product created', productId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create product' });
  }
});

// PUT update product (admin)
router.put('/:id', authenticate, requireAdmin, upload.array('images', 5), async (req, res) => {
  try {
    const { name, category_id, condition_type, price, description, stock_quantity, low_stock_threshold, is_active } = req.body;
    await db.query(
      'UPDATE products SET name=?, category_id=?, condition_type=?, price=?, description=?, stock_quantity=?, low_stock_threshold=?, is_active=? WHERE id=?',
      [xss(name), category_id, condition_type, price, xss(description), stock_quantity, low_stock_threshold || 5, is_active !== undefined ? is_active : 1, req.params.id]
    );

    if (req.files?.length) {
      for (let i = 0; i < req.files.length; i++) {
        const imageUrl = `/uploads/products/${req.files[i].filename}`;
        await db.query('INSERT INTO product_images (product_id, image_url, is_primary) VALUES (?, ?, ?)',
          [req.params.id, imageUrl, false]);
      }
    }

    res.json({ message: 'Product updated' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update product' });
  }
});

// DELETE product (admin)
router.delete('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    await db.query('UPDATE products SET is_active = FALSE WHERE id = ?', [req.params.id]);
    res.json({ message: 'Product deactivated' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete product' });
  }
});

// GET categories
router.get('/meta/categories', async (req, res) => {
  try {
    const [cats] = await db.query('SELECT * FROM categories');
    res.json({ categories: cats });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

module.exports = router;
