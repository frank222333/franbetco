import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';
import toast from 'react-hot-toast';

const fmt = n => Number(n).toLocaleString('en-UG');

export default function Cart() {
  const { cartItems, cartTotal, updateQuantity, removeItem, fetchCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [checkoutForm, setCheckoutForm] = useState({
    delivery_address: user?.location || '',
    delivery_phone: user?.phone || '',
    notes: ''
  });
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [placing, setPlacing] = useState(false);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!checkoutForm.delivery_address) return toast.error('Please enter delivery address');
    setPlacing(true);
    try {
      const res = await API.post('/orders', checkoutForm);
      toast.success(`Order ${res.data.orderNumber} placed successfully!`);
      fetchCart();
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to place order');
    } finally { setPlacing(false); }
  };

  if (cartItems.length === 0) {
    return (
      <div style={{ maxWidth: 600, margin: '80px auto', textAlign: 'center', padding: 20 }}>
        <div style={{ fontSize: 80, marginBottom: 20 }}>🛒</div>
        <h2 style={{ fontSize: 26, fontWeight: 800, color: '#1a1a2e', marginBottom: 12 }}>Your cart is empty</h2>
        <p style={{ color: '#888', marginBottom: 28, lineHeight: 1.6 }}>Add some products to get started!</p>
        <Link to="/products" style={{ background: '#1a2a6c', color: 'white', textDecoration: 'none', padding: '13px 32px', borderRadius: 10, fontWeight: 700, fontSize: 16, display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          <ShoppingBag size={18} /> Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '32px 20px' }}>
      <h1 style={{ fontSize: 28, fontWeight: 800, color: '#1a1a2e', marginBottom: 28, fontFamily: 'Georgia, serif' }}>
        Shopping Cart <span style={{ fontSize: 16, color: '#888', fontFamily: 'inherit', fontWeight: 400 }}>({cartItems.length} items)</span>
      </h1>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 24, alignItems: 'start' }}>
        {/* Items */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {cartItems.map(item => (
            <div key={item.id} style={{ background: 'white', borderRadius: 12, padding: 16, boxShadow: '0 2px 10px rgba(0,0,0,0.07)', display: 'flex', gap: 16, alignItems: 'center' }}>
              <img
                src={item.primary_image || 'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=200'}
                alt={item.name}
                style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 8, flexShrink: 0 }}
                onError={e => { e.target.src = 'https://images.unsplash.com/photo-1488590528505-98d2b5aba04b?w=200'; }}
              />
              <div style={{ flex: 1 }}>
                <Link to={`/products/${item.product_id}`} style={{ fontWeight: 700, color: '#1a1a2e', textDecoration: 'none', fontSize: 15, display: 'block', marginBottom: 4 }}>
                  {item.name}
                </Link>
                <div style={{ color: '#888', fontSize: 13 }}>UGX {fmt(item.price)} each</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <button onClick={() => updateQuantity(item.id, item.quantity - 1)} style={qtyBtnStyle}>
                  <Minus size={14} />
                </button>
                <span style={{ fontWeight: 700, fontSize: 16, minWidth: 24, textAlign: 'center' }}>{item.quantity}</span>
                <button onClick={() => updateQuantity(item.id, item.quantity + 1)} disabled={item.quantity >= item.stock_quantity} style={qtyBtnStyle}>
                  <Plus size={14} />
                </button>
              </div>
              <div style={{ minWidth: 120, textAlign: 'right' }}>
                <div style={{ fontWeight: 800, color: '#1a2a6c', fontSize: 16 }}>UGX {fmt(item.price * item.quantity)}</div>
              </div>
              <button onClick={() => removeItem(item.id)} style={{ background: '#fee2e2', color: '#dc2626', border: 'none', borderRadius: 8, padding: '8px', cursor: 'pointer' }}>
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div style={{ background: 'white', borderRadius: 16, padding: 24, boxShadow: '0 2px 15px rgba(0,0,0,0.08)', position: 'sticky', top: 80 }}>
          <h3 style={{ fontWeight: 800, fontSize: 18, marginBottom: 20, color: '#1a1a2e' }}>Order Summary</h3>
          {cartItems.map(item => (
            <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, fontSize: 13, color: '#555' }}>
              <span>{item.name} × {item.quantity}</span>
              <span>UGX {fmt(item.price * item.quantity)}</span>
            </div>
          ))}
          <div style={{ borderTop: '2px dashed #e5e7eb', marginTop: 16, paddingTop: 16, display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: 18, color: '#1a2a6c' }}>
            <span>Total</span>
            <span>UGX {fmt(cartTotal)}</span>
          </div>
          <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 8, padding: 12, marginTop: 16, fontSize: 12, color: '#065f46' }}>
            💡 Pay after delivery via Mobile Money or cash
          </div>
          <button onClick={() => setCheckoutOpen(true)} style={{
            width: '100%', marginTop: 16, background: 'linear-gradient(135deg, #1a2a6c, #b21f1f)',
            color: 'white', border: 'none', borderRadius: 10, padding: '14px',
            cursor: 'pointer', fontWeight: 800, fontSize: 16,
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8
          }}>
            Place Order <ArrowRight size={18} />
          </button>
        </div>
      </div>

      {/* Checkout Modal */}
      {checkoutOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 20 }}>
          <div style={{ background: 'white', borderRadius: 20, padding: 36, width: '100%', maxWidth: 500 }}>
            <h2 style={{ fontWeight: 800, marginBottom: 20, color: '#1a1a2e' }}>Confirm Your Order</h2>
            <form onSubmit={handlePlaceOrder} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={lStyle}>Delivery Address *</label>
                <textarea required value={checkoutForm.delivery_address}
                  onChange={e => setCheckoutForm({ ...checkoutForm, delivery_address: e.target.value })}
                  style={{ ...iStyle, height: 70, resize: 'none' }}
                  placeholder="Your full delivery address in Kampala" />
              </div>
              <div>
                <label style={lStyle}>Delivery Phone Number *</label>
                <input required value={checkoutForm.delivery_phone}
                  onChange={e => setCheckoutForm({ ...checkoutForm, delivery_phone: e.target.value })}
                  style={iStyle} placeholder="+256 7XX XXX XXX" />
              </div>
              <div>
                <label style={lStyle}>Special Instructions (Optional)</label>
                <textarea value={checkoutForm.notes}
                  onChange={e => setCheckoutForm({ ...checkoutForm, notes: e.target.value })}
                  style={{ ...iStyle, height: 60, resize: 'none' }}
                  placeholder="E.g. Call before delivery..." />
              </div>
              <div style={{ background: '#f0f4ff', borderRadius: 8, padding: 12, fontSize: 13, color: '#1a2a6c' }}>
                <strong>Total: UGX {fmt(cartTotal)}</strong> — Payment after delivery (Mobile Money or Cash)
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button type="submit" disabled={placing} style={{
                  flex: 2, background: '#1a2a6c', color: 'white', border: 'none',
                  borderRadius: 10, padding: '12px', cursor: 'pointer', fontWeight: 700, fontSize: 15
                }}>{placing ? 'Placing Order...' : 'Confirm Order'}</button>
                <button type="button" onClick={() => setCheckoutOpen(false)} style={{
                  flex: 1, background: 'white', color: '#666', border: '1px solid #ddd',
                  borderRadius: 10, padding: '12px', cursor: 'pointer', fontWeight: 600
                }}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const qtyBtnStyle = { width: 30, height: 30, border: '1px solid #e5e7eb', borderRadius: 6, background: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' };
const lStyle = { display: 'block', fontWeight: 700, marginBottom: 6, fontSize: 13, color: '#444' };
const iStyle = { width: '100%', padding: '10px 12px', border: '2px solid #e5e7eb', borderRadius: 8, fontSize: 14, boxSizing: 'border-box', outline: 'none', fontFamily: 'inherit' };
