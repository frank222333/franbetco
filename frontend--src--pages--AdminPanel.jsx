import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Package, ShoppingBag, Users, MessageSquare,
  TrendingUp, AlertTriangle, CheckCircle, XCircle, Clock,
  Plus, Edit, Trash2, CreditCard, ChevronDown, ChevronUp,
  FileText, Search, Upload, X, Image, Tag, RefreshCw,
  ToggleLeft, ToggleRight, Boxes, ArrowUpDown, Save
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';
import toast from 'react-hot-toast';

const fmt = n => Number(n).toLocaleString('en-UG');
const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
const UPLOADS_BASE = API_BASE.replace('/api', '');

const statusConfig = {
  pending:    { color: '#92400e', bg: '#fef3c7', label: 'Pending' },
  processing: { color: '#1e40af', bg: '#dbeafe', label: 'Processing' },
  dispatched: { color: '#6b21a8', bg: '#f3e8ff', label: 'Dispatched' },
  delivered:  { color: '#065f46', bg: '#d1fae5', label: 'Delivered' },
  paid:       { color: '#1a2a6c', bg: '#e0e7ff', label: 'Paid ✓' },
  cancelled:  { color: '#9f1239', bg: '#fee2e2', label: 'Cancelled' },
};

const CATEGORIES = [
  { id: '1', label: 'Used Computers' },
  { id: '2', label: 'Brand New Computers' },
  { id: '3', label: 'Phone Accessories' },
];

const emptyProduct = {
  name: '', category_id: '1', condition_type: 'used',
  price: '', description: '', stock_quantity: '', low_stock_threshold: '5',
  is_active: true,
};

// ─── Shared style tokens ────────────────────────────────────────────────────
const card  = { background: 'white', borderRadius: 14, boxShadow: '0 2px 12px rgba(0,0,0,0.08)' };
const h1    = { fontSize: 24, fontWeight: 800, color: '#1a1a2e', marginBottom: 24, fontFamily: 'Georgia, serif' };
const lbl   = { display: 'block', fontWeight: 700, marginBottom: 5, fontSize: 12, color: '#555', textTransform: 'uppercase', letterSpacing: 0.5 };
const inp   = { width: '100%', padding: '10px 12px', border: '1.5px solid #e5e7eb', borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box', background: 'white', fontFamily: 'inherit', transition: 'border-color 0.2s' };
const focus = e => { e.target.style.borderColor = '#1a2a6c'; };
const blur  = e => { e.target.style.borderColor = '#e5e7eb'; };

// ════════════════════════════════════════════════════════════════════════════
export default function AdminPanel() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [section, setSection]       = useState('dashboard');
  const [stats, setStats]           = useState({});
  const [lowStock, setLowStock]     = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [users, setUsers]           = useState([]);
  const [products, setProducts]     = useState([]);
  const [orders, setOrders]         = useState([]);
  const [bargains, setBargains]     = useState([]);
  const [expanded, setExpanded]     = useState(null);
  const [productModal, setProductModal] = useState(false);
  const [editingId, setEditingId]   = useState(null);
  const [productForm, setProductForm] = useState(emptyProduct);
  const [imageFiles, setImageFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [saving, setSaving]         = useState(false);
  const [productSearch, setProductSearch] = useState('');
  const [productCatFilter, setProductCatFilter] = useState('');
  const [paymentModal, setPaymentModal] = useState(null);
  const [paymentForm, setPaymentForm] = useState({
    payment_method: 'mobile_money', mobile_money_provider: 'mtn',
    transaction_reference: '', amount_paid: '', notes: ''
  });
  const fileInputRef = useRef();

  // ── Fetchers ───────────────────────────────────────────────────────────
  const fetchDashboard = useCallback(async () => {
    try {
      const r = await API.get('/admin/stats');
      setStats(r.data.stats || {});
      setLowStock(r.data.low_stock || []);
      setRecentOrders(r.data.recent_orders || []);
    } catch (e) { console.error(e); }
  }, []);

  const fetchUsers    = useCallback(async () => { try { const r = await API.get('/admin/users');   setUsers(r.data.users || []); } catch {} }, []);
  const fetchProducts = useCallback(async () => { try { const r = await API.get('/products?limit=200'); setProducts(r.data.products || []); } catch {} }, []);
  const fetchOrders   = useCallback(async () => { try { const r = await API.get('/orders?limit=100'); setOrders(r.data.orders || []); } catch {} }, []);
  const fetchBargains = useCallback(async () => { try { const r = await API.get('/bargain');        setBargains(r.data.requests || []); } catch {} }, []);

  useEffect(() => {
    if (section === 'dashboard') fetchDashboard();
    else if (section === 'users')    fetchUsers();
    else if (section === 'products') fetchProducts();
    else if (section === 'orders')   fetchOrders();
    else if (section === 'bargains') fetchBargains();
  }, [section]);

  // ── Product Modal helpers ──────────────────────────────────────────────
  const openNewProduct = () => {
    setEditingId(null);
    setProductForm(emptyProduct);
    setImageFiles([]);
    setImagePreviews([]);
    setExistingImages([]);
    setProductModal(true);
  };

  const openEditProduct = async (p) => {
    setEditingId(p.id);
    setProductForm({
      name: p.name, category_id: String(p.category_id),
      condition_type: p.condition_type, price: p.price,
      description: p.description || '', stock_quantity: p.stock_quantity,
      low_stock_threshold: p.low_stock_threshold || 5,
      is_active: p.is_active !== false,
    });
    setImageFiles([]);
    setImagePreviews([]);
    // fetch existing images
    try {
      const r = await API.get(`/products/${p.id}`);
      setExistingImages(r.data.product?.images || []);
    } catch { setExistingImages([]); }
    setProductModal(true);
  };

  const handleImagePick = (e) => {
    const files = [...e.target.files];
    setImageFiles(prev => [...prev, ...files]);
    const previews = files.map(f => URL.createObjectURL(f));
    setImagePreviews(prev => [...prev, ...previews]);
  };

  const removeNewImage = (idx) => {
    setImageFiles(prev => prev.filter((_, i) => i !== idx));
    setImagePreviews(prev => prev.filter((_, i) => i !== idx));
  };

  const pf = (key, val) => setProductForm(prev => ({ ...prev, [key]: val }));

  const saveProduct = async () => {
    if (!productForm.name.trim())  return toast.error('Product name is required');
    if (!productForm.price)        return toast.error('Price is required');
    if (productForm.stock_quantity === '') return toast.error('Stock quantity is required');

    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(productForm).forEach(([k, v]) => fd.append(k, v));
      imageFiles.forEach(f => fd.append('images', f));

      if (editingId) {
        await API.put(`/products/${editingId}`, fd);
        toast.success('✅ Product updated successfully!');
      } else {
        await API.post('/products', fd);
        toast.success('✅ Product created successfully!');
      }
      setProductModal(false);
      fetchProducts();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to save product');
    } finally { setSaving(false); }
  };

  const toggleActive = async (p) => {
    try {
      const fd = new FormData();
      Object.entries({
        name: p.name, category_id: p.category_id,
        condition_type: p.condition_type, price: p.price,
        description: p.description || '', stock_quantity: p.stock_quantity,
        low_stock_threshold: p.low_stock_threshold || 5,
        is_active: p.is_active ? 0 : 1,
      }).forEach(([k, v]) => fd.append(k, v));
      await API.put(`/products/${p.id}`, fd);
      toast.success(p.is_active ? 'Product deactivated' : 'Product activated');
      fetchProducts();
    } catch { toast.error('Failed to update'); }
  };

  const updateStockInline = async (p, newQty) => {
    if (isNaN(newQty) || newQty < 0) return;
    try {
      const fd = new FormData();
      Object.entries({
        name: p.name, category_id: p.category_id,
        condition_type: p.condition_type, price: p.price,
        description: p.description || '', stock_quantity: newQty,
        low_stock_threshold: p.low_stock_threshold || 5,
        is_active: p.is_active ? 1 : 0,
      }).forEach(([k, v]) => fd.append(k, v));
      await API.put(`/products/${p.id}`, fd);
      toast.success('Stock updated');
      fetchProducts();
    } catch { toast.error('Failed to update stock'); }
  };

  // ── Other handlers ─────────────────────────────────────────────────────
  const handleUserStatus  = async (id, status) => {
    try { await API.put(`/admin/users/${id}/status`, { status }); toast.success(`User ${status}`); fetchUsers(); }
    catch { toast.error('Failed to update user'); }
  };

  const handleOrderStatus = async (id, status) => {
    try { await API.put(`/orders/${id}/status`, { status }); toast.success('Status updated'); fetchOrders(); }
    catch { toast.error('Failed to update'); }
  };

  const handleRecordPayment = async (orderId) => {
    try {
      await API.post(`/orders/${orderId}/payment`, { ...paymentForm });
      toast.success('✅ Payment recorded!');
      setPaymentModal(null);
      fetchOrders(); fetchDashboard();
    } catch (err) { toast.error(err.response?.data?.error || 'Failed to record payment'); }
  };

  const handleBargainReply = async (id, reply) => {
    try { await API.put(`/bargain/${id}`, { admin_reply: reply }); toast.success('Reply saved'); fetchBargains(); }
    catch { toast.error('Failed to save reply'); }
  };

  // ── Filtered products ──────────────────────────────────────────────────
  const filteredProducts = products.filter(p => {
    const matchSearch = !productSearch || p.name.toLowerCase().includes(productSearch.toLowerCase());
    const matchCat    = !productCatFilter || String(p.category_id) === productCatFilter;
    return matchSearch && matchCat;
  });

  // ── Nav items ──────────────────────────────────────────────────────────
  const navItems = [
    { id: 'dashboard', label: 'Dashboard',  icon: <LayoutDashboard size={18} /> },
    { id: 'products',  label: 'Products',   icon: <Package size={18} /> },
    { id: 'orders',    label: 'Orders',     icon: <ShoppingBag size={18} />, badge: stats.pending_orders },
    { id: 'users',     label: 'Customers',  icon: <Users size={18} />, badge: stats.pending_approvals },
    { id: 'bargains',  label: 'Bargains',   icon: <MessageSquare size={18} />, badge: stats.unread_bargains },
  ];

  // ════════════════════════════════════════════════════════════════════════
  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f0f2f8' }}>

      {/* ── Sidebar ── */}
      <div style={{ width: 240, background: 'linear-gradient(180deg,#0f1b4c 0%,#1a2a6c 100%)', color: 'white', display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
        <div style={{ padding: '24px 20px 20px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
          <div style={{ fontFamily: 'Georgia, serif', fontSize: 18, fontWeight: 800 }}>
            Frabetco<span style={{ color: '#ffd700' }}>.ug</span>
          </div>
          <div style={{ fontSize: 11, opacity: 0.5, marginTop: 2, textTransform: 'uppercase', letterSpacing: 1 }}>Admin Panel</div>
        </div>

        <nav style={{ flex: 1, padding: '16px 12px' }}>
          {navItems.map(item => (
            <button key={item.id} onClick={() => setSection(item.id)} style={{
              width: '100%', display: 'flex', alignItems: 'center', gap: 10,
              padding: '10px 12px', borderRadius: 8, border: 'none', cursor: 'pointer',
              background: section === item.id ? 'rgba(255,215,0,0.15)' : 'transparent',
              color: section === item.id ? '#ffd700' : 'rgba(255,255,255,0.7)',
              fontWeight: section === item.id ? 700 : 500, fontSize: 14, textAlign: 'left',
              marginBottom: 4, transition: 'all 0.2s', position: 'relative'
            }}>
              {item.icon} {item.label}
              {item.badge > 0 && (
                <span style={{ position: 'absolute', right: 10, background: '#b21f1f', color: 'white', borderRadius: 10, padding: '1px 7px', fontSize: 11, fontWeight: 700 }}>
                  {item.badge}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div style={{ padding: '16px 12px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          <div style={{ fontSize: 12, opacity: 0.5, padding: '0 4px', marginBottom: 8 }}>{user?.full_name}</div>
          <button onClick={() => { logout(); navigate('/'); }} style={{
            width: '100%', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)',
            color: 'rgba(255,255,255,0.6)', borderRadius: 8, padding: '9px', cursor: 'pointer', fontSize: 13, fontWeight: 600
          }}>Sign Out</button>
        </div>
      </div>

      {/* ── Main content ── */}
      <div style={{ flex: 1, padding: '28px 32px', overflowY: 'auto', maxHeight: '100vh' }}>

        {/* ══ DASHBOARD ══ */}
        {section === 'dashboard' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <h1 style={{ ...h1, margin: 0 }}>Dashboard Overview</h1>
              <button onClick={fetchDashboard} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'white', border: '1px solid #e5e7eb', borderRadius: 8, padding: '8px 14px', cursor: 'pointer', fontSize: 13, fontWeight: 600, color: '#555' }}>
                <RefreshCw size={14} /> Refresh
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(155px,1fr))', gap: 16, marginBottom: 28 }}>
              {[
                { label: 'Total Revenue',     value: `UGX ${fmt(stats.total_revenue||0)}`, color: '#059669', icon: <TrendingUp size={20}/> },
                { label: 'Total Orders',      value: stats.total_orders||0,                color: '#1a2a6c', icon: <ShoppingBag size={20}/> },
                { label: 'Pending Orders',    value: stats.pending_orders||0,              color: '#d97706', icon: <Clock size={20}/> },
                { label: 'Total Products',    value: stats.total_products||0,              color: '#0891b2', icon: <Package size={20}/> },
                { label: 'Customers',         value: stats.total_customers||0,             color: '#7c3aed', icon: <Users size={20}/> },
                { label: 'Pending Approvals', value: stats.pending_approvals||0,           color: '#dc2626', icon: <AlertTriangle size={20}/> },
                { label: 'Unread Bargains',   value: stats.unread_bargains||0,             color: '#f59e0b', icon: <MessageSquare size={20}/> },
              ].map(s => (
                <div key={s.label} style={{ ...card, padding: '18px', borderTop: `4px solid ${s.color}` }}>
                  <div style={{ color: s.color, marginBottom: 8 }}>{s.icon}</div>
                  <div style={{ fontSize: 22, fontWeight: 800, color: '#1a1a2e' }}>{s.value}</div>
                  <div style={{ fontSize: 11, color: '#888', marginTop: 4 }}>{s.label}</div>
                </div>
              ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
              <div style={{ ...card, padding: 20 }}>
                <h3 style={{ fontWeight: 800, marginBottom: 16, color: '#1a1a2e' }}>Recent Orders</h3>
                {recentOrders.length === 0 && <p style={{ color: '#aaa', fontSize: 13 }}>No orders yet</p>}
                {recentOrders.map(o => (
                  <div key={o.order_number} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #f5f5f5', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 13 }}>{o.order_number}</div>
                      <div style={{ fontSize: 12, color: '#888' }}>{o.full_name}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ background: statusConfig[o.status]?.bg, color: statusConfig[o.status]?.color, padding: '2px 8px', borderRadius: 8, fontSize: 11, fontWeight: 700 }}>
                        {statusConfig[o.status]?.label || o.status}
                      </span>
                      <div style={{ fontSize: 12, fontWeight: 700, marginTop: 3 }}>UGX {fmt(o.total_amount)}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ ...card, padding: 20 }}>
                <h3 style={{ fontWeight: 800, marginBottom: 16, color: '#1a1a2e' }}>⚠️ Low Stock Alert</h3>
                {lowStock.length === 0
                  ? <p style={{ color: '#888', fontSize: 13 }}>All products have healthy stock levels ✓</p>
                  : lowStock.map(p => (
                    <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #f5f5f5', alignItems: 'center' }}>
                      <div style={{ fontWeight: 600, fontSize: 13, maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ background: p.stock_quantity === 0 ? '#fee2e2' : '#fef3c7', color: p.stock_quantity === 0 ? '#dc2626' : '#92400e', padding: '2px 10px', borderRadius: 8, fontSize: 12, fontWeight: 700 }}>
                          {p.stock_quantity} left
                        </span>
                        <button onClick={() => { setSection('products'); }} style={{ fontSize: 11, color: '#1a2a6c', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 700 }}>Edit →</button>
                      </div>
                    </div>
                  ))
                }
              </div>
            </div>
          </div>
        )}

        {/* ══ PRODUCTS ══ */}
        {section === 'products' && (
          <div>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
              <div>
                <h1 style={{ ...h1, margin: 0 }}>Products Management</h1>
                <p style={{ color: '#888', fontSize: 13, marginTop: 4 }}>{filteredProducts.length} of {products.length} products</p>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button onClick={fetchProducts} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'white', border: '1px solid #e5e7eb', borderRadius: 8, padding: '9px 14px', cursor: 'pointer', fontSize: 13, fontWeight: 600, color: '#555' }}>
                  <RefreshCw size={14} />
                </button>
                <button onClick={openNewProduct} style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  background: 'linear-gradient(135deg,#1a2a6c,#2d3e9e)', color: 'white',
                  border: 'none', borderRadius: 10, padding: '10px 22px',
                  cursor: 'pointer', fontWeight: 700, fontSize: 14,
                  boxShadow: '0 4px 12px rgba(26,42,108,0.3)'
                }}>
                  <Plus size={17} /> Add New Product
                </button>
              </div>
            </div>

            {/* Filter bar */}
            <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
              <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
                <Search size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#aaa' }} />
                <input value={productSearch} onChange={e => setProductSearch(e.target.value)}
                  placeholder="Search products by name..." style={{ ...inp, paddingLeft: 34 }}
                  onFocus={focus} onBlur={blur} />
              </div>
              <select value={productCatFilter} onChange={e => setProductCatFilter(e.target.value)} style={{ ...inp, width: 'auto', paddingRight: 32 }}>
                <option value="">All Categories</option>
                {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
              </select>
            </div>

            {/* Products Table */}
            <div style={{ ...card, overflow: 'hidden' }}>
              {/* Table header */}
              <div style={{ display: 'grid', gridTemplateColumns: '60px 1fr 140px 110px 90px 100px 110px', gap: 0, background: '#f8f9ff', borderBottom: '2px solid #e5e7eb', padding: '10px 16px', fontSize: 11, fontWeight: 700, color: '#888', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                <span>Image</span>
                <span>Product</span>
                <span>Category</span>
                <span>Price</span>
                <span>Stock</span>
                <span>Status</span>
                <span style={{ textAlign: 'right' }}>Actions</span>
              </div>

              {filteredProducts.length === 0 && (
                <div style={{ textAlign: 'center', padding: '48px 20px', color: '#aaa' }}>
                  <Package size={40} style={{ marginBottom: 12, opacity: 0.3 }} />
                  <p style={{ fontWeight: 600 }}>No products found</p>
                  <button onClick={openNewProduct} style={{ marginTop: 16, background: '#1a2a6c', color: 'white', border: 'none', borderRadius: 8, padding: '9px 20px', cursor: 'pointer', fontWeight: 700 }}>
                    Add First Product
                  </button>
                </div>
              )}

              {filteredProducts.map((p, idx) => (
                <ProductRow
                  key={p.id}
                  product={p}
                  idx={idx}
                  onEdit={() => openEditProduct(p)}
                  onToggle={() => toggleActive(p)}
                  onStockUpdate={(qty) => updateStockInline(p, qty)}
                />
              ))}
            </div>
          </div>
        )}

        {/* ══ ORDERS ══ */}
        {section === 'orders' && (
          <div>
            <h1 style={h1}>Orders Management</h1>
            {orders.length === 0 && <p style={{ color: '#888', textAlign: 'center', padding: 40 }}>No orders yet.</p>}
            {orders.map(order => (
              <div key={order.id} style={{ ...card, marginBottom: 10, overflow: 'hidden' }}>
                <div style={{ padding: '14px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', gap: 12 }}
                  onClick={() => setExpanded(expanded === order.id ? null : order.id)}>
                  <div style={{ flex: 1 }}>
                    <span style={{ fontWeight: 800, color: '#1a2a6c', fontSize: 14 }}>{order.order_number}</span>
                    <span style={{ color: '#888', fontSize: 12, marginLeft: 10 }}>{order.full_name} • {order.phone}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <span style={{ background: statusConfig[order.status]?.bg, color: statusConfig[order.status]?.color, padding: '3px 12px', borderRadius: 10, fontSize: 11, fontWeight: 700 }}>
                      {statusConfig[order.status]?.label || order.status}
                    </span>
                    <span style={{ fontWeight: 800, color: '#1a2a6c', fontSize: 14 }}>UGX {fmt(order.total_amount)}</span>
                    <span style={{ fontSize: 11, color: '#aaa' }}>{new Date(order.created_at).toLocaleDateString()}</span>
                    {expanded === order.id ? <ChevronUp size={15} color="#aaa" /> : <ChevronDown size={15} color="#aaa" />}
                  </div>
                </div>

                {expanded === order.id && (
                  <div style={{ padding: '0 20px 20px', borderTop: '1px solid #f0f0f0' }}>
                    <div style={{ marginTop: 14, display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                      <span style={{ fontSize: 12, fontWeight: 700, color: '#555' }}>Update Status:</span>
                      {['processing','dispatched','delivered','cancelled'].map(s => (
                        <button key={s} onClick={() => handleOrderStatus(order.id, s)} style={{
                          padding: '5px 12px', borderRadius: 8, cursor: 'pointer', fontSize: 12, fontWeight: 600, textTransform: 'capitalize',
                          border: order.status === s ? 'none' : '1px solid #ddd',
                          background: order.status === s ? statusConfig[s]?.bg : 'white',
                          color: order.status === s ? statusConfig[s]?.color : '#555',
                        }}>{s}</button>
                      ))}
                      {order.status !== 'paid' && (
                        <button onClick={() => { setPaymentModal(order); setPaymentForm(f => ({ ...f, amount_paid: order.total_amount })); }} style={{
                          display: 'flex', alignItems: 'center', gap: 5,
                          padding: '5px 14px', borderRadius: 8, background: '#1a2a6c', color: 'white',
                          border: 'none', cursor: 'pointer', fontSize: 12, fontWeight: 700
                        }}>
                          <CreditCard size={13} /> Record Payment
                        </button>
                      )}
                      {order.status === 'paid' && (
                        <a href={`${API_BASE}/receipt/${order.id}`} target="_blank" rel="noreferrer" style={{
                          display: 'flex', alignItems: 'center', gap: 5, padding: '5px 12px',
                          borderRadius: 8, background: '#d1fae5', color: '#065f46', textDecoration: 'none', fontSize: 12, fontWeight: 700
                        }}>
                          <FileText size={13} /> Receipt
                        </a>
                      )}
                    </div>
                    <div style={{ marginTop: 10, fontSize: 12, color: '#666' }}>
                      📍 {order.delivery_address} &nbsp;|&nbsp; 📞 {order.delivery_phone}
                      {order.paid_at && <span style={{ marginLeft: 10, color: '#059669', fontWeight: 600 }}>✅ Paid via {order.payment_method}</span>}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* ══ USERS ══ */}
        {section === 'users' && (
          <div>
            <h1 style={h1}>Customer Accounts</h1>
            {['pending','approved','rejected'].map(status => {
              const list = users.filter(u => u.status === status);
              if (!list.length) return null;
              const colors = { pending: '#d97706', approved: '#059669', rejected: '#dc2626' };
              return (
                <div key={status} style={{ marginBottom: 28 }}>
                  <h3 style={{ fontWeight: 800, marginBottom: 12, color: colors[status], textTransform: 'capitalize' }}>
                    {status === 'pending' ? '⏳' : status === 'approved' ? '✅' : '❌'} {status} ({list.length})
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {list.map(u => (
                      <div key={u.id} style={{ ...card, padding: '14px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: 15 }}>{u.full_name}</div>
                          <div style={{ fontSize: 12, color: '#888', marginTop: 2 }}>{u.email} • {u.phone} {u.location ? `• ${u.location}` : ''}</div>
                          <div style={{ fontSize: 11, color: '#bbb', marginTop: 2 }}>Joined {new Date(u.created_at).toLocaleDateString()}</div>
                        </div>
                        {status === 'pending' && (
                          <div style={{ display: 'flex', gap: 8 }}>
                            <button onClick={() => handleUserStatus(u.id,'approved')} style={{ display: 'flex', alignItems: 'center', gap: 5, background: '#d1fae5', color: '#065f46', border: 'none', borderRadius: 8, padding: '7px 16px', cursor: 'pointer', fontWeight: 700, fontSize: 13 }}>
                              <CheckCircle size={14} /> Approve
                            </button>
                            <button onClick={() => handleUserStatus(u.id,'rejected')} style={{ display: 'flex', alignItems: 'center', gap: 5, background: '#fee2e2', color: '#dc2626', border: 'none', borderRadius: 8, padding: '7px 14px', cursor: 'pointer', fontWeight: 700, fontSize: 13 }}>
                              <XCircle size={14} /> Reject
                            </button>
                          </div>
                        )}
                        {status !== 'pending' && (
                          <span style={{ fontSize: 12, fontWeight: 700, padding: '3px 14px', borderRadius: 10, background: status === 'approved' ? '#d1fae5' : '#fee2e2', color: status === 'approved' ? '#065f46' : '#dc2626' }}>
                            {status}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ══ BARGAINS ══ */}
        {section === 'bargains' && (
          <div>
            <h1 style={h1}>Bargain Requests <span style={{ fontSize: 14, color: '#888', fontFamily: 'inherit', fontWeight: 400 }}>({bargains.length} total)</span></h1>
            {bargains.length === 0 && <div style={{ textAlign: 'center', padding: 60, color: '#aaa' }}><MessageSquare size={40} style={{ opacity: 0.3, marginBottom: 12 }} /><p>No bargain requests yet</p></div>}
            {bargains.map(b => <BargainCard key={b.id} bargain={b} onReply={handleBargainReply} />)}
          </div>
        )}
      </div>

      {/* ══ PRODUCT MODAL ══ */}
      {productModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', zIndex: 2000, padding: '20px', overflowY: 'auto' }}>
          <div style={{ background: 'white', borderRadius: 20, width: '100%', maxWidth: 680, marginTop: 20, marginBottom: 20, boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
            {/* Modal header */}
            <div style={{ background: 'linear-gradient(135deg,#1a2a6c,#2d3e9e)', color: 'white', padding: '22px 28px', borderRadius: '20px 20px 0 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h2 style={{ margin: 0, fontWeight: 800, fontSize: 20 }}>
                  {editingId ? '✏️ Edit Product' : '➕ Add New Product'}
                </h2>
                <p style={{ margin: '4px 0 0', opacity: 0.7, fontSize: 13 }}>
                  {editingId ? 'Update product details and images' : 'Fill in the details to list a new product'}
                </p>
              </div>
              <button onClick={() => setProductModal(false)} style={{ background: 'rgba(255,255,255,0.15)', border: 'none', color: 'white', borderRadius: 8, padding: 8, cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            {/* Modal body */}
            <div style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 20 }}>

              {/* Product Name */}
              <div>
                <label style={lbl}>Product Name *</label>
                <input value={productForm.name} onChange={e => pf('name', e.target.value)}
                  style={inp} placeholder="e.g. Dell Latitude E5470 Core i5"
                  onFocus={focus} onBlur={blur} />
              </div>

              {/* Category + Condition row */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div>
                  <label style={lbl}>Category *</label>
                  <select value={productForm.category_id} onChange={e => pf('category_id', e.target.value)} style={inp}>
                    {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
                  </select>
                </div>
                <div>
                  <label style={lbl}>Condition *</label>
                  <div style={{ display: 'flex', gap: 0, border: '1.5px solid #e5e7eb', borderRadius: 8, overflow: 'hidden' }}>
                    {[['used','Used / Pre-owned'],['new','Brand New']].map(([val, lab]) => (
                      <button key={val} type="button" onClick={() => pf('condition_type', val)} style={{
                        flex: 1, padding: '10px 8px', border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 700, transition: 'all 0.2s',
                        background: productForm.condition_type === val ? (val === 'new' ? '#d1fae5' : '#fef3c7') : 'white',
                        color: productForm.condition_type === val ? (val === 'new' ? '#065f46' : '#92400e') : '#888',
                      }}>{lab}</button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Price + Stock row */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
                <div>
                  <label style={lbl}>Price (UGX) *</label>
                  <input type="number" value={productForm.price} onChange={e => pf('price', e.target.value)}
                    style={inp} placeholder="e.g. 1250000" onFocus={focus} onBlur={blur} />
                  {productForm.price && <span style={{ fontSize: 11, color: '#888', marginTop: 3, display: 'block' }}>= UGX {fmt(productForm.price)}</span>}
                </div>
                <div>
                  <label style={lbl}>Stock Quantity *</label>
                  <input type="number" value={productForm.stock_quantity} onChange={e => pf('stock_quantity', e.target.value)}
                    style={inp} placeholder="e.g. 5" onFocus={focus} onBlur={blur} />
                </div>
                <div>
                  <label style={lbl}>Low Stock Alert at</label>
                  <input type="number" value={productForm.low_stock_threshold} onChange={e => pf('low_stock_threshold', e.target.value)}
                    style={inp} placeholder="5" onFocus={focus} onBlur={blur} />
                </div>
              </div>

              {/* Description */}
              <div>
                <label style={lbl}>Description</label>
                <textarea value={productForm.description} onChange={e => pf('description', e.target.value)}
                  style={{ ...inp, height: 100, resize: 'vertical' }}
                  placeholder="Describe the product — specs, condition details, what's included..."
                  onFocus={focus} onBlur={blur} />
              </div>

              {/* Active toggle (edit only) */}
              {editingId && (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#f8f9ff', borderRadius: 10, padding: '12px 16px' }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>Product Visibility</div>
                    <div style={{ fontSize: 12, color: '#888', marginTop: 2 }}>
                      {productForm.is_active ? 'Product is visible to customers' : 'Product is hidden from the store'}
                    </div>
                  </div>
                  <button type="button" onClick={() => pf('is_active', !productForm.is_active)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: productForm.is_active ? '#059669' : '#aaa' }}>
                    {productForm.is_active ? <ToggleRight size={36} /> : <ToggleLeft size={36} />}
                  </button>
                </div>
              )}

              {/* Image Upload */}
              <div>
                <label style={lbl}>Product Images</label>

                {/* Existing images (edit mode) */}
                {existingImages.length > 0 && (
                  <div style={{ marginBottom: 12 }}>
                    <p style={{ fontSize: 12, color: '#888', marginBottom: 8 }}>Current images:</p>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      {existingImages.map((img, i) => (
                        <div key={i} style={{ width: 80, height: 80, borderRadius: 8, overflow: 'hidden', border: '2px solid #e5e7eb' }}>
                          <img src={img.image_url?.startsWith('http') ? img.image_url : `${UPLOADS_BASE}${img.image_url}`}
                            alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            onError={e => { e.target.src = 'https://images.unsplash.com/photo-1488590528505-98d2b5aba04b?w=200'; }} />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* New image previews */}
                {imagePreviews.length > 0 && (
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
                    {imagePreviews.map((src, i) => (
                      <div key={i} style={{ position: 'relative', width: 80, height: 80 }}>
                        <img src={src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 8, border: '2px solid #1a2a6c' }} />
                        <button onClick={() => removeNewImage(i)} style={{
                          position: 'absolute', top: -6, right: -6, background: '#dc2626', color: 'white',
                          border: 'none', borderRadius: '50%', width: 20, height: 20, cursor: 'pointer',
                          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0
                        }}>
                          <X size={11} />
                        </button>
                        {i === 0 && <span style={{ position: 'absolute', bottom: 2, left: 2, background: '#1a2a6c', color: 'white', fontSize: 9, padding: '1px 5px', borderRadius: 4, fontWeight: 700 }}>MAIN</span>}
                      </div>
                    ))}
                  </div>
                )}

                {/* Upload button */}
                <input ref={fileInputRef} type="file" multiple accept="image/*" onChange={handleImagePick} style={{ display: 'none' }} />
                <button type="button" onClick={() => fileInputRef.current.click()} style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  background: '#f0f4ff', color: '#1a2a6c', border: '2px dashed #c7d2fe',
                  borderRadius: 10, padding: '12px 20px', cursor: 'pointer', fontWeight: 700, fontSize: 14, width: '100%', justifyContent: 'center'
                }}>
                  <Upload size={18} /> Click to Upload Images (max 5MB each)
                </button>
                <p style={{ fontSize: 11, color: '#aaa', marginTop: 6 }}>First image will be the main product photo. Supported: JPG, PNG, WEBP</p>
              </div>
            </div>

            {/* Modal footer */}
            <div style={{ padding: '16px 28px 24px', display: 'flex', gap: 10, borderTop: '1px solid #f0f0f0' }}>
              <button onClick={saveProduct} disabled={saving} style={{
                flex: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                background: 'linear-gradient(135deg,#1a2a6c,#2d3e9e)', color: 'white',
                border: 'none', borderRadius: 10, padding: '13px', cursor: saving ? 'not-allowed' : 'pointer',
                fontWeight: 800, fontSize: 15, opacity: saving ? 0.7 : 1,
                boxShadow: '0 4px 12px rgba(26,42,108,0.3)'
              }}>
                <Save size={17} /> {saving ? 'Saving...' : (editingId ? 'Update Product' : 'Create Product')}
              </button>
              <button onClick={() => setProductModal(false)} style={{
                flex: 1, background: '#f3f4f6', color: '#666', border: 'none',
                borderRadius: 10, padding: '13px', cursor: 'pointer', fontWeight: 600, fontSize: 14
              }}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* ══ PAYMENT MODAL ══ */}
      {paymentModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000, padding: 20 }}>
          <div style={{ background: 'white', borderRadius: 20, padding: 32, width: '100%', maxWidth: 460, boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
            <h2 style={{ fontWeight: 800, marginBottom: 6, color: '#1a1a2e' }}>💳 Record Payment</h2>
            <p style={{ color: '#888', marginBottom: 20, fontSize: 13 }}>
              Order <strong>{paymentModal.order_number}</strong> — Total: <strong style={{ color: '#1a2a6c' }}>UGX {fmt(paymentModal.total_amount)}</strong>
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={lbl}>Payment Method</label>
                <div style={{ display: 'flex', gap: 0, border: '1.5px solid #e5e7eb', borderRadius: 8, overflow: 'hidden' }}>
                  {[['mobile_money','📱 Mobile Money'],['cash','💵 Cash']].map(([val, lab]) => (
                    <button key={val} type="button" onClick={() => setPaymentForm(f => ({ ...f, payment_method: val }))} style={{
                      flex: 1, padding: '10px', border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 700,
                      background: paymentForm.payment_method === val ? '#1a2a6c' : 'white',
                      color: paymentForm.payment_method === val ? 'white' : '#666',
                    }}>{lab}</button>
                  ))}
                </div>
              </div>
              {paymentForm.payment_method === 'mobile_money' && (
                <>
                  <div>
                    <label style={lbl}>Provider</label>
                    <div style={{ display: 'flex', gap: 0, border: '1.5px solid #e5e7eb', borderRadius: 8, overflow: 'hidden' }}>
                      {[['mtn','MTN MoMo 🟡'],['airtel','Airtel Money 🔴']].map(([val, lab]) => (
                        <button key={val} type="button" onClick={() => setPaymentForm(f => ({ ...f, mobile_money_provider: val }))} style={{
                          flex: 1, padding: '9px', border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 700,
                          background: paymentForm.mobile_money_provider === val ? (val === 'mtn' ? '#fef3c7' : '#fee2e2') : 'white',
                          color: paymentForm.mobile_money_provider === val ? (val === 'mtn' ? '#92400e' : '#9f1239') : '#666',
                        }}>{lab}</button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label style={lbl}>Transaction Reference</label>
                    <input value={paymentForm.transaction_reference} onChange={e => setPaymentForm(f => ({ ...f, transaction_reference: e.target.value }))}
                      style={inp} placeholder="e.g. MM123456789" onFocus={focus} onBlur={blur} />
                  </div>
                </>
              )}
              <div>
                <label style={lbl}>Amount Paid (UGX)</label>
                <input type="number" value={paymentForm.amount_paid} onChange={e => setPaymentForm(f => ({ ...f, amount_paid: e.target.value }))}
                  style={inp} onFocus={focus} onBlur={blur} />
              </div>
              <div>
                <label style={lbl}>Notes (Optional)</label>
                <input value={paymentForm.notes} onChange={e => setPaymentForm(f => ({ ...f, notes: e.target.value }))}
                  style={inp} placeholder="Any notes..." onFocus={focus} onBlur={blur} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
              <button onClick={() => handleRecordPayment(paymentModal.id)} style={{ flex: 2, background: '#1a2a6c', color: 'white', border: 'none', borderRadius: 10, padding: '12px', cursor: 'pointer', fontWeight: 800, fontSize: 15 }}>
                ✅ Confirm Payment
              </button>
              <button onClick={() => setPaymentModal(null)} style={{ flex: 1, background: '#f3f4f6', color: '#666', border: 'none', borderRadius: 10, padding: '12px', cursor: 'pointer', fontWeight: 600 }}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Product Table Row ──────────────────────────────────────────────────────
function ProductRow({ product: p, idx, onEdit, onToggle, onStockUpdate }) {
  const [editingStock, setEditingStock] = useState(false);
  const [stockVal, setStockVal] = useState(String(p.stock_quantity));
  const imgSrc = p.primary_image?.startsWith('http')
    ? p.primary_image
    : p.primary_image
      ? `${(process.env.REACT_APP_API_URL || 'http://localhost:5000/api').replace('/api', '')}${p.primary_image}`
      : 'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=200';

  return (
    <div style={{
      display: 'grid', gridTemplateColumns: '60px 1fr 140px 110px 90px 100px 110px',
      gap: 0, padding: '10px 16px', borderBottom: '1px solid #f5f5f5',
      alignItems: 'center', background: idx % 2 === 0 ? 'white' : '#fafbff',
      opacity: p.is_active ? 1 : 0.55, transition: 'all 0.2s'
    }}>
      {/* Image */}
      <img src={imgSrc} alt={p.name}
        style={{ width: 44, height: 44, objectFit: 'cover', borderRadius: 8, border: '1px solid #eee' }}
        onError={e => { e.target.src = 'https://images.unsplash.com/photo-1488590528505-98d2b5aba04b?w=200'; }} />

      {/* Name + category */}
      <div style={{ paddingLeft: 10 }}>
        <div style={{ fontWeight: 700, fontSize: 13, color: '#1a1a2e', lineHeight: 1.3 }}>{p.name}</div>
        <div style={{ fontSize: 11, color: '#aaa', marginTop: 2 }}>
          <span style={{ background: p.condition_type === 'new' ? '#d1fae5' : '#fef3c7', color: p.condition_type === 'new' ? '#065f46' : '#92400e', padding: '1px 7px', borderRadius: 6, fontWeight: 700 }}>
            {p.condition_type === 'new' ? 'New' : 'Used'}
          </span>
        </div>
      </div>

      {/* Category */}
      <div style={{ fontSize: 12, color: '#666' }}>{p.category_name}</div>

      {/* Price */}
      <div style={{ fontWeight: 800, color: '#1a2a6c', fontSize: 13 }}>UGX {Number(p.price).toLocaleString('en-UG')}</div>

      {/* Stock — inline editable */}
      <div>
        {editingStock ? (
          <div style={{ display: 'flex', gap: 4 }}>
            <input type="number" value={stockVal} onChange={e => setStockVal(e.target.value)}
              style={{ width: 52, padding: '4px 6px', border: '1.5px solid #1a2a6c', borderRadius: 6, fontSize: 13, outline: 'none' }}
              autoFocus onKeyDown={e => { if (e.key === 'Enter') { onStockUpdate(Number(stockVal)); setEditingStock(false); } if (e.key === 'Escape') { setEditingStock(false); setStockVal(String(p.stock_quantity)); } }}
            />
            <button onClick={() => { onStockUpdate(Number(stockVal)); setEditingStock(false); }} style={{ background: '#1a2a6c', color: 'white', border: 'none', borderRadius: 6, padding: '4px 7px', cursor: 'pointer', fontSize: 11 }}>✓</button>
          </div>
        ) : (
          <span onClick={() => setEditingStock(true)} title="Click to edit stock"
            style={{ fontWeight: 700, fontSize: 13, cursor: 'pointer', color: p.stock_quantity === 0 ? '#dc2626' : p.stock_quantity <= (p.low_stock_threshold || 5) ? '#d97706' : '#059669', borderBottom: '1px dashed currentColor' }}>
            {p.stock_quantity}
          </span>
        )}
      </div>

      {/* Active status */}
      <div>
        <button onClick={onToggle} title={p.is_active ? 'Click to deactivate' : 'Click to activate'} style={{
          display: 'flex', alignItems: 'center', gap: 4,
          background: p.is_active ? '#d1fae5' : '#f3f4f6', color: p.is_active ? '#065f46' : '#aaa',
          border: 'none', borderRadius: 8, padding: '4px 10px', cursor: 'pointer', fontSize: 11, fontWeight: 700
        }}>
          {p.is_active ? <><CheckCircle size={11} /> Active</> : <><XCircle size={11} /> Hidden</>}
        </button>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
        <button onClick={onEdit} title="Edit product" style={{ background: '#f0f4ff', color: '#1a2a6c', border: 'none', borderRadius: 8, padding: '7px 10px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, fontWeight: 700 }}>
          <Edit size={13} /> Edit
        </button>
      </div>
    </div>
  );
}

// ── Bargain Card ───────────────────────────────────────────────────────────
function BargainCard({ bargain: b, onReply }) {
  const [reply, setReply] = useState(b.admin_reply || '');
  return (
    <div style={{ background: 'white', borderRadius: 14, padding: '18px 20px', marginBottom: 10, boxShadow: '0 2px 8px rgba(0,0,0,0.07)', borderLeft: `4px solid ${b.is_read ? '#e5e7eb' : '#f59e0b'}` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 15 }}>{b.customer_name}</div>
          <div style={{ fontSize: 12, color: '#888' }}>📞 {b.customer_phone}{b.customer_email ? ` • ${b.customer_email}` : ''}</div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {!b.is_read && <span style={{ background: '#fef3c7', color: '#92400e', padding: '2px 10px', borderRadius: 10, fontSize: 11, fontWeight: 700 }}>NEW</span>}
          <span style={{ fontSize: 11, color: '#bbb' }}>{new Date(b.created_at).toLocaleString()}</span>
        </div>
      </div>
      <div style={{ background: '#f8f9ff', borderRadius: 10, padding: '10px 14px', marginBottom: 12, fontSize: 13 }}>
        <strong>{b.product_name || 'General inquiry'}</strong>
        <div style={{ marginTop: 6, color: '#555' }}>
          Listed: <strong>UGX {Number(b.original_price||0).toLocaleString('en-UG')}</strong>
          {' '}→ Offered: <strong style={{ color: '#059669', fontSize: 15 }}>UGX {Number(b.proposed_price).toLocaleString('en-UG')}</strong>
          {b.original_price && b.proposed_price && (
            <span style={{ marginLeft: 8, color: '#dc2626', fontSize: 12 }}>
              ({Math.round((1 - b.proposed_price / b.original_price) * 100)}% below asking)
            </span>
          )}
        </div>
        {b.message && <div style={{ marginTop: 6, color: '#666', fontStyle: 'italic' }}>"{b.message}"</div>}
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        <input value={reply} onChange={e => setReply(e.target.value)}
          placeholder="Type your reply to the customer..." style={{ flex: 1, padding: '9px 12px', border: '1.5px solid #e5e7eb', borderRadius: 8, fontSize: 13, outline: 'none', fontFamily: 'inherit' }}
          onFocus={e => e.target.style.borderColor = '#1a2a6c'}
          onBlur={e => e.target.style.borderColor = '#e5e7eb'}
        />
        <button onClick={() => onReply(b.id, reply)} style={{ background: '#1a2a6c', color: 'white', border: 'none', borderRadius: 8, padding: '9px 18px', cursor: 'pointer', fontWeight: 700, fontSize: 13, whiteSpace: 'nowrap' }}>
          Save Reply
        </button>
      </div>
      {b.admin_reply && (
        <div style={{ marginTop: 8, fontSize: 12, color: '#059669' }}>✅ Your reply: "{b.admin_reply}"</div>
      )}
    </div>
  );
}
