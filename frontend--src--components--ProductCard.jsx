import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Tag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const fmt = (n) => Number(n).toLocaleString('en-UG');

const conditionColors = {
  new: { bg: '#d1fae5', color: '#065f46', label: 'Brand New' },
  used: { bg: '#fef3c7', color: '#92400e', label: 'Used' },
};

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { isLoggedIn, isAdmin } = useAuth();

  const condition = conditionColors[product.condition_type] || conditionColors.used;
  const imgSrc = product.primary_image || `https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=400`;

  return (
    <div style={{
      background: 'white', borderRadius: 12, overflow: 'hidden',
      boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
      transition: 'all 0.25s', cursor: 'pointer',
      display: 'flex', flexDirection: 'column',
      border: '1px solid #f0f0f0'
    }}
      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 8px 30px rgba(26,42,108,0.15)'; }}
      onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 2px 12px rgba(0,0,0,0.08)'; }}
    >
      <Link to={`/products/${product.id}`} style={{ textDecoration: 'none' }}>
        <div style={{ position: 'relative', height: 200, overflow: 'hidden', background: '#f8f9fa' }}>
          <img
            src={imgSrc}
            alt={product.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.3s' }}
            onError={e => { e.target.src = 'https://images.unsplash.com/photo-1488590528505-98d2b5aba04b?w=400'; }}
            onMouseEnter={e => e.target.style.transform = 'scale(1.05)'}
            onMouseLeave={e => e.target.style.transform = 'scale(1)'}
          />
          <div style={{ position: 'absolute', top: 10, left: 10, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <span style={{
              background: condition.bg, color: condition.color,
              padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700
            }}>{condition.label}</span>
            {product.stock_quantity === 0 && (
              <span style={{ background: '#fee2e2', color: '#dc2626', padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700 }}>
                Out of Stock
              </span>
            )}
          </div>
        </div>
        <div style={{ padding: '14px 16px 8px' }}>
          <p style={{ fontSize: 11, color: '#888', marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.5 }}>
            {product.category_name}
          </p>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: '#1a1a2e', margin: 0, lineHeight: 1.3, minHeight: 40,
            display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            {product.name}
          </h3>
          <div style={{ fontSize: 20, fontWeight: 800, color: '#1a2a6c', marginTop: 10 }}>
            UGX {fmt(product.price)}
          </div>
          <p style={{ fontSize: 12, color: '#999', margin: '4px 0 0' }}>
            {product.stock_quantity > 0 ? `${product.stock_quantity} in stock` : 'Currently unavailable'}
          </p>
        </div>
      </Link>
      <div style={{ padding: '8px 16px 14px', marginTop: 'auto', display: 'flex', gap: 8 }}>
        {isLoggedIn && !isAdmin && product.stock_quantity > 0 && (
          <button onClick={() => addToCart(product.id)} style={{
            flex: 1, background: '#1a2a6c', color: 'white',
            border: 'none', borderRadius: 8, padding: '9px 0', cursor: 'pointer',
            fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
            transition: 'background 0.2s'
          }}
            onMouseEnter={e => e.currentTarget.style.background = '#0f1b4c'}
            onMouseLeave={e => e.currentTarget.style.background = '#1a2a6c'}
          >
            <ShoppingCart size={15} /> Add to Cart
          </button>
        )}
        <Link to={`/products/${product.id}?bargain=1`} style={{
          display: 'flex', alignItems: 'center', gap: 5,
          background: '#fff7e0', color: '#92400e', textDecoration: 'none',
          border: '1px solid #fde68a', borderRadius: 8, padding: '9px 12px',
          fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap'
        }}>
          <Tag size={13} /> Bargain
        </Link>
      </div>
    </div>
  );
}
