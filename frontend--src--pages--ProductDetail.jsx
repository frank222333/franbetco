import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { ShoppingCart, Tag, Phone, MessageCircle, ChevronLeft, Package, Star } from 'lucide-react';
import API from '../utils/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const fmt = n => Number(n).toLocaleString('en-UG');

export default function ProductDetail() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const { addToCart } = useCart();
  const { isLoggedIn, isAdmin } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImg, setSelectedImg] = useState(0);
  const [bargainOpen, setBargainOpen] = useState(searchParams.get('bargain') === '1');
  const [bargainForm, setBargainForm] = useState({ customer_name: '', customer_phone: '', customer_email: '', proposed_price: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    API.get(`/products/${id}`).then(res => {
      setProduct(res.data.product);
    }).catch(() => toast.error('Product not found')).finally(() => setLoading(false));
  }, [id]);

  const handleBargainSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await API.post('/bargain', {
        ...bargainForm,
        product_id: product.id,
        product_name: product.name,
        original_price: product.price,
      });
      toast.success('Bargain request sent! We\'ll contact you soon.');
      setBargainOpen(false);
      setBargainForm({ customer_name: '', customer_phone: '', customer_email: '', proposed_price: '', message: '' });
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to send request');
    } finally { setSubmitting(false); }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: 80, fontSize: 18, color: '#888' }}>Loading...</div>;
  if (!product) return <div style={{ textAlign: 'center', padding: 80 }}><h2>Product not found</h2><Link to="/products">Go back</Link></div>;

  const images = product.images?.length
    ? product.images.map(i => i.image_url)
    : ['https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=600'];

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 20px' }}>
      <Link to="/products" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#1a2a6c', textDecoration: 'none', fontWeight: 600, marginBottom: 24, fontSize: 14 }}>
        <ChevronLeft size={18} /> Back to Products
      </Link>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40, alignItems: 'start' }}>
        {/* Images */}
        <div>
          <div style={{ borderRadius: 16, overflow: 'hidden', background: '#f8f9fa', height: 380, marginBottom: 12 }}>
            <img src={images[selectedImg]} alt={product.name}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              onError={e => { e.target.src = 'https://images.unsplash.com/photo-1488590528505-98d2b5aba04b?w=600'; }}
            />
          </div>
          {images.length > 1 && (
            <div style={{ display: 'flex', gap: 8 }}>
              {images.map((img, i) => (
                <div key={i} onClick={() => setSelectedImg(i)} style={{
                  width: 70, height: 70, borderRadius: 8, overflow: 'hidden', cursor: 'pointer',
                  border: `2px solid ${selectedImg === i ? '#1a2a6c' : '#e5e7eb'}`
                }}>
                  <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    onError={e => { e.target.src = 'https://images.unsplash.com/photo-1488590528505-98d2b5aba04b?w=200'; }}
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
            <span style={{
              background: product.condition_type === 'new' ? '#d1fae5' : '#fef3c7',
              color: product.condition_type === 'new' ? '#065f46' : '#92400e',
              padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 700
            }}>{product.condition_type === 'new' ? 'Brand New' : 'Used'}</span>
            <span style={{ background: '#f0f4ff', color: '#1a2a6c', padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600 }}>
              {product.category_name}
            </span>
          </div>

          <h1 style={{ fontSize: 26, fontWeight: 800, color: '#1a1a2e', margin: '0 0 12px', lineHeight: 1.2 }}>
            {product.name}
          </h1>

          <div style={{ fontSize: 36, fontWeight: 900, color: '#1a2a6c', marginBottom: 8 }}>
            UGX {fmt(product.price)}
          </div>

          <p style={{ color: product.stock_quantity > 0 ? '#059669' : '#dc2626', fontWeight: 700, fontSize: 14, marginBottom: 20 }}>
            {product.stock_quantity > 0 ? `✓ ${product.stock_quantity} in stock` : '✗ Out of stock'}
          </p>

          <p style={{ color: '#555', lineHeight: 1.7, marginBottom: 24, fontSize: 15 }}>
            {product.description}
          </p>

          {/* Actions */}
          {isLoggedIn && !isAdmin && product.stock_quantity > 0 && (
            <div style={{ display: 'flex', gap: 10, marginBottom: 16, alignItems: 'center' }}>
              <div style={{ display: 'flex', border: '2px solid #e5e7eb', borderRadius: 8, overflow: 'hidden' }}>
                <button onClick={() => setQty(Math.max(1, qty - 1))} style={{ width: 36, background: 'white', border: 'none', cursor: 'pointer', fontSize: 18, fontWeight: 600 }}>−</button>
                <span style={{ padding: '0 16px', display: 'flex', alignItems: 'center', fontWeight: 700 }}>{qty}</span>
                <button onClick={() => setQty(Math.min(product.stock_quantity, qty + 1))} style={{ width: 36, background: 'white', border: 'none', cursor: 'pointer', fontSize: 18, fontWeight: 600 }}>+</button>
              </div>
              <button onClick={() => addToCart(product.id, qty)} style={{
                flex: 1, background: '#1a2a6c', color: 'white', border: 'none',
                borderRadius: 8, padding: '12px 0', cursor: 'pointer', fontWeight: 700, fontSize: 16,
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8
              }}>
                <ShoppingCart size={18} /> Add to Cart
              </button>
            </div>
          )}

          {!isLoggedIn && (
            <Link to="/login" style={{ display: 'block', background: '#1a2a6c', color: 'white', textDecoration: 'none', textAlign: 'center', padding: '13px', borderRadius: 8, fontWeight: 700, marginBottom: 16 }}>
              Login to Purchase
            </Link>
          )}

          <button onClick={() => setBargainOpen(!bargainOpen)} style={{
            width: '100%', background: '#fff7e0', color: '#92400e',
            border: '2px solid #fde68a', borderRadius: 8, padding: '12px 0', cursor: 'pointer',
            fontWeight: 700, fontSize: 15, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            marginBottom: 16
          }}>
            <Tag size={17} /> Contact to Bargain / Negotiate Price
          </button>

          {/* Contact Links */}
          <div style={{ display: 'flex', gap: 10 }}>
            <a href="tel:+256708504714" style={contactLinkStyle('#f0f4ff', '#1a2a6c')}>
              <Phone size={16} /> Call Us
            </a>
            <a href={`https://wa.me/256750031974?text=Hi, I'm interested in: ${product.name} (UGX ${fmt(product.price)})`} target="_blank" rel="noreferrer" style={contactLinkStyle('#f0fdf4', '#065f46')}>
              <MessageCircle size={16} /> WhatsApp
            </a>
          </div>
        </div>
      </div>

      {/* Bargain Form */}
      {bargainOpen && (
        <div style={{ background: '#fffbeb', border: '2px solid #fde68a', borderRadius: 16, padding: 28, marginTop: 32 }}>
          <h3 style={{ fontWeight: 800, color: '#92400e', marginBottom: 4 }}>💬 Propose Your Price</h3>
          <p style={{ color: '#a16207', marginBottom: 20, fontSize: 14 }}>
            Listed price: <strong>UGX {fmt(product.price)}</strong> — Enter your offer below. We'll contact you via phone.
          </p>
          <form onSubmit={handleBargainSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div>
              <label style={{ ...labelStyle, color: '#92400e' }}>Your Name *</label>
              <input required value={bargainForm.customer_name} onChange={e => setBargainForm({ ...bargainForm, customer_name: e.target.value })}
                style={bInputStyle} placeholder="Full name" />
            </div>
            <div>
              <label style={{ ...labelStyle, color: '#92400e' }}>Phone Number *</label>
              <input required value={bargainForm.customer_phone} onChange={e => setBargainForm({ ...bargainForm, customer_phone: e.target.value })}
                style={bInputStyle} placeholder="+256 7XX XXX XXX" />
            </div>
            <div>
              <label style={{ ...labelStyle, color: '#92400e' }}>Email (Optional)</label>
              <input type="email" value={bargainForm.customer_email} onChange={e => setBargainForm({ ...bargainForm, customer_email: e.target.value })}
                style={bInputStyle} placeholder="your@email.com" />
            </div>
            <div>
              <label style={{ ...labelStyle, color: '#92400e' }}>Your Offered Price (UGX) *</label>
              <input required type="number" value={bargainForm.proposed_price} onChange={e => setBargainForm({ ...bargainForm, proposed_price: e.target.value })}
                style={bInputStyle} placeholder="e.g. 1000000" />
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={{ ...labelStyle, color: '#92400e' }}>Message (Optional)</label>
              <textarea value={bargainForm.message} onChange={e => setBargainForm({ ...bargainForm, message: e.target.value })}
                style={{ ...bInputStyle, height: 80, resize: 'vertical' }}
                placeholder="Any details about your offer..." />
            </div>
            <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 10 }}>
              <button type="submit" disabled={submitting} style={{
                background: '#d97706', color: 'white', border: 'none', borderRadius: 8,
                padding: '11px 28px', cursor: 'pointer', fontWeight: 700, fontSize: 15
              }}>{submitting ? 'Sending...' : 'Send Offer'}</button>
              <button type="button" onClick={() => setBargainOpen(false)} style={{
                background: 'white', color: '#666', border: '1px solid #ddd', borderRadius: 8,
                padding: '11px 20px', cursor: 'pointer', fontWeight: 600
              }}>Cancel</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

const labelStyle = { display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 5, textTransform: 'uppercase', letterSpacing: 0.5 };
const bInputStyle = { width: '100%', padding: '10px 12px', border: '1px solid #fde68a', borderRadius: 8, fontSize: 14, background: 'white', boxSizing: 'border-box', outline: 'none' };
const contactLinkStyle = (bg, color) => ({
  flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
  background: bg, color, textDecoration: 'none',
  border: `1px solid ${color}30`, borderRadius: 8, padding: '10px',
  fontWeight: 600, fontSize: 14
});
