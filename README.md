# Frabetco.ug — Full Stack E-Commerce System

> Used & New Computers + Phone Accessories | Kampala, Uganda

---

## 📦 Project Structure

```
frabetco/
├── backend/                  # Node.js + Express API
│   ├── routes/
│   │   ├── auth.js           # Register, Login, JWT
│   │   ├── products.js       # CRUD Products + Image Upload
│   │   ├── cart.js           # Shopping Cart
│   │   ├── orders.js         # Orders + Status + Payment
│   │   ├── bargain.js        # Price Negotiation Requests
│   │   ├── admin.js          # Admin Stats + User Management
│   │   └── receipt.js        # HTML Receipt Generator
│   ├── middleware/
│   │   └── auth.js           # JWT Authentication Middleware
│   ├── utils/
│   │   ├── db.js             # MySQL Connection Pool
│   │   └── receipt.js        # Receipt HTML Template
│   ├── uploads/              # Product image files (auto-created)
│   ├── .env.example          # Environment variable template
│   ├── server.js             # Express app entry point
│   └── package.json
├── frontend/                 # React 18 App
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Home.jsx          # Landing page with hero + categories
│   │   │   ├── Products.jsx      # Product listing with filters
│   │   │   ├── ProductDetail.jsx # Product page + Bargain form
│   │   │   ├── Auth.jsx          # Login + Register
│   │   │   ├── Cart.jsx          # Shopping Cart + Checkout
│   │   │   ├── Dashboard.jsx     # Customer order history + profile
│   │   │   ├── AdminPanel.jsx    # Full Admin Interface
│   │   │   └── Contact.jsx       # Contact page
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── Footer.jsx
│   │   │   └── ProductCard.jsx
│   │   ├── context/
│   │   │   ├── AuthContext.jsx   # JWT Auth state
│   │   │   └── CartContext.jsx   # Cart state
│   │   ├── utils/api.js          # Axios instance
│   │   ├── App.jsx               # Routing
│   │   └── index.js
│   └── package.json
└── database/
    └── schema.sql                # Full DB schema + seed data
```

---

## 🚀 Setup Instructions

### Prerequisites

- Node.js v18+
- MySQL 8.0+
- npm or yarn

---

### Step 1: Database Setup

```bash
# Login to MySQL
mysql -u root -p

# Run schema (creates DB + tables + sample data)
source /path/to/frabetco/database/schema.sql

# Or directly:
mysql -u root -p < database/schema.sql
```

The schema creates:
- All tables with proper relationships
- 3 categories (Used Computers, New Computers, Phone Accessories)
- 10 sample products
- 1 default admin account

---

### Step 2: Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Copy and configure environment
cp .env.example .env
```

Edit `.env` with your values:

```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=frabetco_db

JWT_SECRET=your_long_random_secret_here
JWT_EXPIRES_IN=7d

EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_app_password
ADMIN_EMAIL=frankjah08@gmail.com

FRONTEND_URL=http://localhost:3000
WHATSAPP_NUMBER=+256750031974
```

```bash
# Start backend (development)
npm run dev

# Start backend (production)
npm start
```

Backend runs on: `http://localhost:5000`

---

### Step 3: Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create environment file
echo "REACT_APP_API_URL=http://localhost:5000/api" > .env

# Start development server
npm start
```

Frontend runs on: `http://localhost:3000`

---

## 🔐 Default Admin Credentials

```
URL:      http://localhost:3000/admin
Email:    frankjah08@gmail.com
Password: Admin@Frabetco2025
```

⚠️ **Change the admin password immediately after first login!**

---

## 🧭 Feature Walkthrough

### Customer Flow

1. **Register** at `/register` → Account is PENDING by default
2. **Admin approves** in Admin Panel → Users section
3. **Customer logs in** at `/login`
4. **Browse products** at `/products` — filter by category, condition, price
5. **View product** detail — add to cart or use bargain form
6. **Cart** at `/cart` — adjust quantities, place order
7. **Order placed** → status = `pending`, no payment yet
8. Admin dispatches → status = `dispatched`
9. Customer receives item → Admin marks `delivered`
10. Customer pays → Admin records payment (MTN/Airtel ref or cash)
11. Order status = `paid` → **Receipt available to download**

### Admin Flow

- `/admin` → Full sidebar panel
- **Dashboard**: Revenue, orders, low-stock alerts, recent orders
- **Orders**: View all orders, update status, record payments, generate receipts
- **Products**: Add/edit/delete products with image upload
- **Customers**: Approve or reject new registrations
- **Bargains**: View price negotiation requests, reply to them

---

## 🗃️ API Endpoints Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new customer |
| POST | `/api/auth/login` | Login (returns JWT) |
| GET  | `/api/auth/me` | Get current user |

### Products
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET  | `/api/products` | List products (supports `?category=`, `?search=`, `?condition=`, `?min_price=`, `?max_price=`) |
| GET  | `/api/products/:id` | Single product with images |
| POST | `/api/products` | Create product (admin, multipart/form-data) |
| PUT  | `/api/products/:id` | Update product (admin) |
| DELETE | `/api/products/:id` | Deactivate product (admin) |
| GET  | `/api/products/meta/categories` | Get all categories |

### Cart (Authenticated)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET  | `/api/cart` | View cart |
| POST | `/api/cart/add` | Add item |
| PUT  | `/api/cart/:id` | Update quantity |
| DELETE | `/api/cart/:id` | Remove item |

### Orders
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/orders` | Place order |
| GET  | `/api/orders/my` | My orders (customer) |
| GET  | `/api/orders/:id` | Order detail |
| GET  | `/api/orders` | All orders (admin) |
| PUT  | `/api/orders/:id/status` | Update status (admin) |
| POST | `/api/orders/:id/payment` | Record payment (admin) |

### Receipts
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/receipt/:orderId` | HTML receipt (paid orders only) |

### Bargains
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/bargain` | Submit bargain request (public) |
| GET  | `/api/bargain` | All requests (admin) |
| PUT  | `/api/bargain/:id` | Reply to request (admin) |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/stats` | Dashboard statistics |
| GET | `/api/admin/users` | All customers |
| PUT | `/api/admin/users/:id/status` | Approve/Reject user |

---

## 🗄️ Database Schema Summary

```
users          — id, full_name, email, phone, location, password_hash, role, status
categories     — id, name, slug, description
products       — id, name, category_id, condition_type, price, description, stock_quantity, low_stock_threshold
product_images — id, product_id, image_url, is_primary
orders         — id, order_number, customer_id, delivery_address, total_amount, status
order_items    — id, order_id, product_id, quantity, unit_price, subtotal
payments       — id, order_id, payment_method, mobile_money_provider, transaction_reference, amount_paid
bargain_requests — id, customer_name, product_id, proposed_price, message, is_read, admin_reply
cart_items     — id, user_id, product_id, quantity
```

---

## 🌐 Deployment Guide

### Option A: cPanel Hosting

1. **Backend**: Upload to Node.js app directory, set up .env via cPanel environment manager
2. **Frontend**: Run `npm run build`, upload `build/` folder to public_html
3. **Database**: Import `schema.sql` via phpMyAdmin

### Option B: VPS (Ubuntu)

```bash
# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install nodejs mysql-server nginx

# Clone project, setup DB
mysql -u root -p < database/schema.sql

# Backend with PM2
cd backend && npm install
pm2 start server.js --name frabetco-api
pm2 save

# Frontend build
cd frontend && npm install && npm run build
# Configure Nginx to serve build/ and proxy /api to :5000
```

### Option C: Railway / Render (Cloud)

1. Push to GitHub
2. Create MySQL database on PlanetScale or Railway
3. Deploy backend as Node.js service with env vars
4. Deploy frontend as static site with `npm run build`

---

## 🔒 Security Notes

- All passwords are bcrypt-hashed (10 rounds)
- JWT tokens expire after 7 days
- XSS sanitization on all user inputs
- SQL injection prevented by parameterized queries
- Role-based access control on all admin routes
- File upload restricted to images, 5MB max
- CORS configured for specific frontend origin

---

## 📱 Mobile Money Receipt Example

When admin records MTN payment with ref `MM123456789`:

```
ORDER: FRB-20250115-4823
Customer: John Doe | +256 700 111 222
Items: Dell Latitude i5 × 1 = UGX 1,250,000
Payment: MTN Mobile Money | Ref: MM123456789
Date: January 15, 2025 | STATUS: PAID ✓
```

Receipt is available as printable HTML at `/api/receipt/{orderId}`

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router 6, Axios |
| Styling | Pure CSS-in-JS (no framework) |
| Backend | Node.js, Express 4 |
| Database | MySQL 8 with mysql2 |
| Auth | JWT (jsonwebtoken) + bcryptjs |
| File Upload | Multer |
| XSS Protection | xss library |
| Receipt | Server-rendered HTML |

---

## 📞 Business Contact (Configure in .env)

- **Phone (Airtel)**: +256 070 850 4714
- **Phone (MTN)**: +256 078 315 6375
- **WhatsApp**: +256 075 003 1974
- **Email**: frankjah08@gmail.com
- **Location**: Kampala, Uganda

---

*Built for Frabetco.ug | © 2025*
