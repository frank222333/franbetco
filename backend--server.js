require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/cart', require('./routes/cart'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/bargain', require('./routes/bargain'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/receipt', require('./routes/receipt'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Frabetco.ug API is running', timestamp: new Date() });
});

// DB connection test endpoint — visit http://localhost:5000/api/test-db to verify
app.get('/api/test-db', async (req, res) => {
  try {
    const db = require('./utils/db');
    const [rows] = await db.query('SELECT COUNT(*) as user_count FROM users');
    res.json({
      status: 'ok',
      message: 'Database connected successfully',
      user_count: rows[0].user_count
    });
  } catch (err) {
    res.status(500).json({
      status: 'error',
      message: 'Database connection failed',
      detail: err.message
    });
  }
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🚀 Frabetco.ug API running on port ${PORT}`);
  console.log(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔗 Test DB:     http://localhost:${PORT}/api/test-db`);
  console.log(`❤️  Health:      http://localhost:${PORT}/api/health\n`);
});
