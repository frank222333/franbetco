-- Run this if you already imported schema.sql and login is failing
-- This fixes the admin password hash and resets admin account

USE frabetco_db;

-- Fix admin account (password: Admin@Frabetco2025)
UPDATE users 
SET password_hash = '$2a$10$97gqudFdKTDyqmgIg/A9wesw7WqUixEgv3A8BkyHZ3PyfSMj1tod2',
    role = 'admin',
    status = 'approved'
WHERE email = 'frankjah08@gmail.com';

-- If no rows updated (admin doesn't exist yet), insert it
INSERT INTO users (full_name, email, phone, location, password_hash, role, status)
SELECT 'Frabetco Admin', 'frankjah08@gmail.com', '+256750031974', 'Kampala, Uganda',
       '$2a$10$97gqudFdKTDyqmgIg/A9wesw7WqUixEgv3A8BkyHZ3PyfSMj1tod2', 'admin', 'approved'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'frankjah08@gmail.com');

-- Verify
SELECT id, full_name, email, role, status FROM users WHERE role = 'admin';
