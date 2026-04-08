import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package, FileText, User, Clock, CheckCircle, Truck, XCircle, CreditCard } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';

const fmt = n => Number(n).toLocaleString('en-UG');

const statusConfig = {
  pending:    { icon: <Clock size={15} />,       color: '#92400e', bg: '#fef3c7', label: 'Pending' },
  processing: { icon: <Package size={15} />,     color: '#1e40af', bg: '#dbeafe', label: 'Processing' },
  dispatched: { icon: <Truck size={15} />,       color: '#6b21a8', bg: '#f3e8ff', label: 'Dispatched' },
  delivered:  { icon: <CheckCircle size={15} />, color: '#065f46', bg: '#d1fae5', label: 'Delivered' },
  paid:       { icon: <CreditCard size={15} />,  color: '#1a2a6c', bg: '#e0e7ff', label: 'Paid ✓' },
  cancelled:  { icon: <XCircle size={15} />,     color: '#9f1239', bg: '#fee2e2', label: 'Cancelled' },
};

export default function Dashboard() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('orders');
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    API.get('/orders/my').then(res => setOrders(res.data.orders || []))
      .catch(() => {}).finally(() => setLoading(false));
  }, []);

  const StatusBadge = ({ status }) => {
    const cfg = statusConfig[status] || statusConfig.pending;
    return (
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, background: cfg.bg, color: cfg.color, padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 700 }}>
        {cfg.icon} {cfg.label}
      </span>
    );
  };

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '32px 20px' }}>
      {/* Header */}
      <div style={{ background: 'linear-gradient(135deg, #1a2a6c, #b21f1f)', borderRadius: 16, padding: '28px 32px', color: 'white', marginBottom: 28 }}>
        <div style={{ fontSize: 13, opacity: 0.75, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 1 }}>Customer Dashboard</div>
        <h1 style={{ margin: 0, fontSize: 26, fontWeight: 800 }}>Welcome, {user?.full_name?.split(' ')[0]}! 👋</h1>
        <p style={{ margin: '8px 0 0', opacity: 0.8, fontSize: 14 }}>{user?.email} • {user?.phone}</p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 14, marginBottom: 28 }}>
        {[
          { label: 'Total Orders', value: orders.length, color: '#1a2a6c' },
          { label: 'Pending', value: orders.filter(o => o.status === 'pending').length, color: '#d97706' },
          { label: 'Delivered', value: orders.filter(o => ['delivered','paid'].includes(o.status)).length, color: '#059669' },
          { label: 'Paid', value: orders.filter(o => o.status === 'paid').length, color: '#7c3aed' },
        ].map(s => (
          <div key={s.label} style={{ background: 'white', borderRadius: 12, padding: '18px 20px', boxShadow: '0 2px 10px rgba(0,0,0,0.07)', borderLeft: `4px solid ${s.color}` }}>
            <div style={{ fontSize: 28, fontWeight: 800, color: s.color }}>{s.value}</div>
            <div style={{ fontSize: 13, color: '#888', marginTop: 4 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, background: '#f3f4f6', borderRadius: 10, padding: 4, marginBottom: 20, width: 'fit-content' }}>
        {[{ id: 'orders', label: 'My Orders', icon: <Package size={15} /> }, { id: 'profile', label: 'Profile', icon: <User size={15} /> }].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            display: 'flex', alignItems: 'center', gap: 7,
            padding: '8px 20px', borderRadius: 8, border: 'none', cursor: 'pointer',
            background: tab === t.id ? 'white' : 'transparent',
            color: tab === t.id ? '#1a2a6c' : '#666',
            fontWeight: tab === t.id ? 700 : 500, fontSize: 14,
            boxShadow: tab === t.id ? '0 2px 8px rgba(0,0,0,0.1)' : 'none',
            transition: 'all 0.2s'
          }}>{t.icon} {t.label}</button>
        ))}
      </div>

      {/* Orders Tab */}
      {tab === 'orders' && (
        <div>
          {loading ? (
            <div style={{ textAlign: 'center', padding: 60, color: '#888' }}>Loading orders...</div>
          ) : orders.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 60 }}>
              <div style={{ fontSize: 60, marginBottom: 16 }}>📦</div>
              <h3 style={{ fontWeight: 700, color: '#555' }}>No orders yet</h3>
              <p style={{ color: '#888', marginBottom: 20 }}>Start shopping to see your orders here</p>
              <Link to="/products" style={{ background: '#1a2a6c', color: 'white', textDecoration: 'none', padding: '11px 24px', borderRadius: 8, fontWeight: 700 }}>
                Shop Now
              </Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {orders.map(order => (
                <div key={order.id} style={{ background: 'white', borderRadius: 14, boxShadow: '0 2px 10px rgba(0,0,0,0.07)', overflow: 'hidden' }}>
                  <div style={{ padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', borderBottom: expanded === order.id ? '1px solid #f0f0f0' : 'none' }}
                    onClick={() => setExpanded(expanded === order.id ? null : order.id)}>
                    <div>
                      <div style={{ fontWeight: 800, color: '#1a2a6c', fontSize: 16 }}>{order.order_number}</div>
                      <div style={{ fontSize: 13, color: '#888', marginTop: 2 }}>
                        {new Date(order.created_at).toLocaleDateString('en-UG', { dateStyle: 'medium' })} • {order.items?.length} item(s)
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <StatusBadge status={order.status} />
                      <div style={{ fontWeight: 800, color: '#1a1a2e', marginTop: 6, fontSize: 15 }}>UGX {fmt(order.total_amount)}</div>
                    </div>
                  </div>

                  {expanded === order.id && (
                    <div style={{ padding: '16px 20px' }}>
                      {/* Items */}
                      <h4 style={{ fontWeight: 700, marginBottom: 10, color: '#555', fontSize: 13, textTransform: 'uppercase', letterSpacing: 0.5 }}>Items</h4>
                      {order.items?.map(item => (
                        <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f8f8f8', fontSize: 14 }}>
                          <span>{item.product_name} × {item.quantity}</span>
                          <span style={{ fontWeight: 600 }}>UGX {fmt(item.subtotal)}</span>
                        </div>
                      ))}
                      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', fontWeight: 800, color: '#1a2a6c', fontSize: 15 }}>
                        <span>Total</span>
                        <span>UGX {fmt(order.total_amount)}</span>
                      </div>

                      {/* Payment info */}
                      {order.payment_method && (
                        <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 8, padding: '10px 14px', marginTop: 8, fontSize: 13, color: '#065f46' }}>
                          ✅ Paid via {order.payment_method === 'mobile_money' ? 'Mobile Money' : 'Cash'} on{' '}
                          {new Date(order.paid_at).toLocaleDateString('en-UG', { dateStyle: 'medium' })}
                        </div>
                      )}

                      {/* Download Receipt */}
                      {order.status === 'paid' && (
                        <a href={`${process.env.REACT_APP_API_URL || 'http://localhost:5000/api'}/receipt/${order.id}?print=1`}
                          target="_blank" rel="noreferrer"
                          style={{ display: 'inline-flex', alignItems: 'center', gap: 7, marginTop: 12, background: '#1a2a6c', color: 'white', textDecoration: 'none', padding: '9px 20px', borderRadius: 8, fontWeight: 700, fontSize: 13 }}>
                          <FileText size={15} /> Download Receipt
                        </a>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Profile Tab */}
      {tab === 'profile' && (
        <div style={{ background: 'white', borderRadius: 16, padding: 28, boxShadow: '0 2px 10px rgba(0,0,0,0.07)' }}>
          <h3 style={{ fontWeight: 800, marginBottom: 24, color: '#1a1a2e' }}>Account Information</h3>
          {[
            { label: 'Full Name', value: user?.full_name },
            { label: 'Email', value: user?.email },
            { label: 'Phone', value: user?.phone },
            { label: 'Location', value: user?.location || 'Not set' },
            { label: 'Account Status', value: '✅ Active' },
          ].map(f => (
            <div key={f.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '14px 0', borderBottom: '1px solid #f0f0f0' }}>
              <span style={{ color: '#888', fontSize: 14 }}>{f.label}</span>
              <span style={{ fontWeight: 600, color: '#1a1a2e', fontSize: 14 }}>{f.value}</span>
            </div>
          ))}
          <p style={{ marginTop: 20, fontSize: 13, color: '#aaa' }}>To update your profile, contact us via WhatsApp.</p>
        </div>
      )}
    </div>
  );
}
