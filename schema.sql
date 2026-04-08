-- Frabetco.ug Database Schema
CREATE DATABASE IF NOT EXISTS frabetco_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE frabetco_db;

-- Users table
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(150) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  phone VARCHAR(20) NOT NULL,
  location VARCHAR(200),
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('customer','admin') DEFAULT 'customer',
  status ENUM('pending','approved','rejected') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Categories
CREATE TABLE categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(100) UNIQUE NOT NULL,
  description TEXT,
  icon VARCHAR(50)
);

INSERT INTO categories (name, slug, description, icon) VALUES
('Used Computers', 'used-computers', 'Quality pre-owned laptops and desktops', 'laptop'),
('Brand New Computers', 'new-computers', 'Latest brand new laptops and desktops', 'desktop_windows'),
('Phone Accessories', 'phone-accessories', 'Chargers, earphones, cases, screen protectors & more', 'phone_iphone');

-- Products
CREATE TABLE products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  category_id INT NOT NULL,
  condition_type ENUM('new','used') NOT NULL,
  price DECIMAL(12,2) NOT NULL,
  description TEXT,
  stock_quantity INT DEFAULT 0,
  low_stock_threshold INT DEFAULT 5,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id)
);

-- Product images
CREATE TABLE product_images (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL,
  image_url VARCHAR(500) NOT NULL,
  is_primary BOOLEAN DEFAULT FALSE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- Orders
CREATE TABLE orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_number VARCHAR(20) UNIQUE NOT NULL,
  customer_id INT NOT NULL,
  delivery_address TEXT,
  delivery_phone VARCHAR(20),
  notes TEXT,
  total_amount DECIMAL(12,2) NOT NULL,
  status ENUM('pending','processing','dispatched','delivered','paid','cancelled') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES users(id)
);

-- Order items
CREATE TABLE order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT NOT NULL,
  unit_price DECIMAL(12,2) NOT NULL,
  subtotal DECIMAL(12,2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id)
);

-- Payments
CREATE TABLE payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT UNIQUE NOT NULL,
  payment_method ENUM('mobile_money','cash') NOT NULL,
  mobile_money_provider ENUM('mtn','airtel') NULL,
  transaction_reference VARCHAR(100),
  amount_paid DECIMAL(12,2) NOT NULL,
  recorded_by INT NOT NULL,
  paid_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  notes TEXT,
  FOREIGN KEY (order_id) REFERENCES orders(id),
  FOREIGN KEY (recorded_by) REFERENCES users(id)
);

-- Bargaining requests
CREATE TABLE bargain_requests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_name VARCHAR(150) NOT NULL,
  customer_phone VARCHAR(20) NOT NULL,
  customer_email VARCHAR(150),
  product_id INT,
  product_name VARCHAR(200),
  proposed_price DECIMAL(12,2) NOT NULL,
  original_price DECIMAL(12,2),
  message TEXT,
  is_read BOOLEAN DEFAULT FALSE,
  admin_reply TEXT,
  replied_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL
);

-- Cart (session-based, stored in DB)
CREATE TABLE cart_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT DEFAULT 1,
  added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_cart_item (user_id, product_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- Admin: default admin account (password: Admin@Frabetco2025)
-- Re-running this fixes a broken hash if the DB already exists
INSERT INTO users (full_name, email, phone, location, password_hash, role, status)
VALUES ('Frabetco Admin', 'frankjah08@gmail.com', '+256750031974', 'Kampala, Uganda',
'$2a$10$97gqudFdKTDyqmgIg/A9wesw7WqUixEgv3A8BkyHZ3PyfSMj1tod2', 'admin', 'approved')
ON DUPLICATE KEY UPDATE
  password_hash = '$2a$10$97gqudFdKTDyqmgIg/A9wesw7WqUixEgv3A8BkyHZ3PyfSMj1tod2',
  role = 'admin',
  status = 'approved';

-- Sample products
INSERT INTO products (name, category_id, condition_type, price, description, stock_quantity) VALUES
('Dell Latitude E5470 i5', 1, 'used', 1250000, 'Core i5 6th Gen, 8GB RAM, 256GB SSD, 14" display. Excellent condition, fully tested. Battery holds 4+ hours.', 3),
('HP ProBook 450 G3', 1, 'used', 1100000, 'Core i5, 8GB RAM, 500GB HDD, 15.6" display. Minor scratches but fully functional.', 2),
('Lenovo ThinkPad T480', 1, 'used', 1800000, 'Core i7, 16GB RAM, 512GB SSD, 14" FHD. Military-grade durability. 2 batteries included.', 1),
('HP Pavilion 15 (2024)', 2, 'new', 2800000, 'AMD Ryzen 5, 8GB RAM, 512GB SSD, 15.6" FHD IPS. Brand new, sealed box with 1-year warranty.', 5),
('Dell Inspiron 14 (2024)', 2, 'new', 3200000, 'Core i5 13th Gen, 16GB RAM, 512GB SSD. Slim design, backlit keyboard. Box with full accessories.', 4),
('Samsung 65W USB-C Charger', 3, 'new', 85000, 'Fast charging, compatible with Samsung, Tecno, Itel and most USB-C phones. 1.5m cable included.', 30),
('iPhone Lightning Cable (1m)', 3, 'new', 45000, 'MFi certified, braided nylon, supports fast charging. Compatible with all iPhone models.', 50),
('Tecno Spark Case Collection', 3, 'new', 25000, 'Shockproof silicone case. Available for Spark 10, 20, Pop series. Multiple colors.', 100),
('Screen Protector (Universal)', 3, 'new', 15000, 'Tempered glass, 9H hardness, 0.3mm thin. Available for most phone models.', 200),
('JBL-Style TWS Earbuds', 3, 'new', 120000, 'Wireless bluetooth 5.0 earbuds, 20hr battery, IPX4 water resistant. Deep bass sound.', 20);

INSERT INTO product_images (product_id, image_url, is_primary) VALUES
(1, 'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=600', TRUE),
(2, 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600', TRUE),
(3, 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600', TRUE),
(4, 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=600', TRUE),
(5, 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=600', TRUE),
(6, 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=600', TRUE),
(7, 'https://images.unsplash.com/photo-1600003263720-95b45a4035d5?w=600', TRUE),
(8, 'https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?w=600', TRUE),
(9, 'https://images.unsplash.com/photo-1556656793-08538906a9f8?w=600', TRUE),
(10, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600', TRUE);
