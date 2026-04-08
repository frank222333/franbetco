import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Laptop, Smartphone, ShieldCheck, Truck, MessageCircle, Star, ArrowRight, Zap } from 'lucide-react';
import API from '../utils/api';
import ProductCard from '../components/ProductCard';

const fmt = n => Number(n).toLocaleString('en-UG');

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/products?limit=8').then(res => {
      setFeatured(res.data.products || []);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const categories = [
    { icon: '💻', title: 'Used Computers', desc: 'Tested & certified pre-owned laptops', slug: 'used-computers', color: '#f0f4ff', border: '#c7d2fe', count: 'From UGX 800,000' },
    { icon: '🖥️', title: 'New Computers', desc: 'Brand new laptops & desktops', slug: 'new-computers', color: '#f0fdf4', border: '#bbf7d0', count: 'From UGX 2,500,000' },
    { icon: '📱', title: 'Phone Accessories', desc: 'Chargers, cases, earphones & more', slug: 'phone-accessories', color: '#fff7ed', border: '#fed7aa', count: 'From UGX 15,000' },
  ];

  return (
    <div style={{ background: '#f8f9ff', minHeight: '100vh' }}>
      {/* Hero */}
      <section style={{
        background: 'linear-gradient(135deg, #0f1b4c 0%, #1a2a6c 50%, #b21f1f 100%)',
        color: 'white', padding: '80px 20px', position: 'relative', overflow: 'hidden'
      }}>
        <div style={{
          position: 'absolute', top: -60, right: -60,
          width: 300, height: 300, borderRadius: '50%',
          background: 'rgba(255,215,0,0.08)', pointerEvents: 'none'
        }} />
        <div style={{
          position: 'absolute', bottom: -80, left: -40,
          width: 250, height: 250, borderRadius: '50%',
          background: 'rgba(255,255,255,0.04)', pointerEvents: 'none'
        }} />
        <div style={{ maxWidth: 1100, margin: '0 auto', position: 'relative' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40, alignItems: 'center' }}>
            <div>
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 8,
                background: 'rgba(255,215,0,0.15)', border: '1px solid rgba(255,215,0,0.4)',
                borderRadius: 20, padding: '6px 16px', marginBottom: 20, fontSize: 13, color: '#ffd700'
              }}>
                <Zap size={13} fill="#ffd700" /> Uganda's #1 Computer & Accessories Store
              </div>
              <h1 style={{ fontSize: 'clamp(28px, 5vw, 52px)', fontWeight: 900, lineHeight: 1.1, margin: '0 0 20px', fontFamily: 'Georgia, serif' }}>
                Quality Tech at{' '}
                <span style={{ color: '#ffd700' }}>Ugandan Prices</span>
              </h1>
              <p style={{ fontSize: 17, color: 'rgba(255,255,255,0.75)', lineHeight: 1.7, marginBottom: 32, maxWidth: 480 }}>
                Shop tested used laptops, brand new computers, and phone accessories. Pay after delivery via MTN or Airtel Mobile Money.
              </p>
              <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                <Link to="/products" style={{
                  background: '#ffd700', color: '#1a2a6c', textDecoration: 'none',
                  padding: '14px 30px', borderRadius: 10, fontWeight: 800, fontSize: 16,
                  display: 'flex', alignItems: 'center', gap: 8, boxShadow: '0 4px 15px rgba(255,215,0,0.3)'
                }}>
                  Shop Now <ArrowRight size={18} />
                </Link>
                <Link to="/contact" style={{
                  background: 'transparent', color: 'white', textDecoration: 'none',
                  padding: '14px 28px', borderRadius: 10, fontWeight: 600, fontSize: 16,
                  border: '2px solid rgba(255,255,255,0.4)'
                }}>
                  WhatsApp Us
                </Link>
              </div>
              <div style={{ display: 'flex', gap: 24, marginTop: 32 }}>
                {[{ n: '500+', l: 'Products' }, { n: '2000+', l: 'Customers' }, { n: '100%', l: 'Tested' }].map(s => (
                  <div key={s.l}>
                    <div style={{ fontSize: 22, fontWeight: 800, color: '#ffd700' }}>{s.n}</div>
                    <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)' }}>{s.l}</div>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <div style={{ position: 'relative' }}>
                <img
                  src="https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=500"
                  alt="Laptop"
                  style={{ width: '100%', maxWidth: 400, borderRadius: 16, boxShadow: '0 20px 60px rgba(0,0,0,0.4)' }}
                />
                <div style={{
                  position: 'absolute', bottom: -20, left: -20, background: 'white', borderRadius: 12,
                  padding: '12px 18px', boxShadow: '0 8px 25px rgba(0,0,0,0.15)', color: '#1a2a6c'
                }}>
                  <div style={{ fontSize: 11, color: '#888' }}>Pay After Delivery</div>
                  <div style={{ fontWeight: 800, fontSize: 14 }}>MTN • Airtel • Cash</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Badges */}
      <section style={{ background: 'white', padding: '24px 20px', borderBottom: '1px solid #eee' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', display: 'flex', justifyContent: 'center', gap: 40, flexWrap: 'wrap' }}>
          {[
            { icon: <ShieldCheck size={20} color="#1a2a6c" />, text: 'Tested & Certified' },
            { icon: <Truck size={20} color="#1a2a6c" />, text: 'Delivery in Kampala' },
            { icon: <MessageCircle size={20} color="#1a2a6c" />, text: 'Price Negotiable' },
            { icon: <Star size={20} color="#1a2a6c" />, text: '1 Year Warranty (New)' },
          ].map(b => (
            <div key={b.text} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14, fontWeight: 600, color: '#333' }}>
              {b.icon} {b.text}
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section style={{ padding: '60px 20px' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <h2 style={{ textAlign: 'center', fontSize: 32, fontWeight: 800, color: '#1a1a2e', marginBottom: 8, fontFamily: 'Georgia, serif' }}>
            Shop by Category
          </h2>
          <p style={{ textAlign: 'center', color: '#666', marginBottom: 36, fontSize: 16 }}>
            Everything you need for work, school, and staying connected
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20 }}>
            {categories.map(cat => (
              <Link key={cat.slug} to={`/products?category=${cat.slug}`} style={{ textDecoration: 'none' }}>
                <div style={{
                  background: cat.color, border: `2px solid ${cat.border}`,
                  borderRadius: 16, padding: '32px 28px', transition: 'all 0.25s',
                  display: 'flex', flexDirection: 'column', gap: 12
                }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 12px 30px rgba(26,42,108,0.12)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
                >
                  <div style={{ fontSize: 48 }}>{cat.icon}</div>
                  <h3 style={{ fontSize: 22, fontWeight: 800, color: '#1a1a2e', margin: 0 }}>{cat.title}</h3>
                  <p style={{ color: '#555', margin: 0, lineHeight: 1.5 }}>{cat.desc}</p>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 }}>
                    <span style={{ fontSize: 14, fontWeight: 700, color: '#1a2a6c' }}>{cat.count}</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#1a2a6c', fontWeight: 700, fontSize: 14 }}>
                      Browse <ArrowRight size={16} />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section style={{ padding: '20px 20px 60px', background: '#f0f4ff' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
            <h2 style={{ fontSize: 28, fontWeight: 800, color: '#1a1a2e', margin: 0, fontFamily: 'Georgia, serif' }}>
              Featured Products
            </h2>
            <Link to="/products" style={{ color: '#1a2a6c', fontWeight: 700, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 5 }}>
              View All <ArrowRight size={16} />
            </Link>
          </div>
          {loading ? (
            <div style={{ textAlign: 'center', padding: 60, color: '#888' }}>Loading products...</div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 20 }}>
              {featured.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </div>
      </section>

      {/* Payment Info Banner */}
      <section style={{ background: '#1a2a6c', color: 'white', padding: '48px 20px' }}>
        <div style={{ maxWidth: 900, margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontSize: 28, fontWeight: 800, marginBottom: 12, fontFamily: 'Georgia, serif' }}>
            How It Works
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.7)', marginBottom: 40, fontSize: 16 }}>
            Simple, safe and convenient shopping
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 24 }}>
            {[
              { step: '1', title: 'Browse & Order', desc: 'Create an account, browse products and place your order' },
              { step: '2', title: 'We Deliver', desc: 'We bring your item to your location in Kampala' },
              { step: '3', title: 'Inspect It', desc: 'Check the product and make sure you\'re satisfied' },
              { step: '4', title: 'Pay & Receipt', desc: 'Pay via Mobile Money or cash. Receive a PDF receipt instantly' },
            ].map(s => (
              <div key={s.step} style={{ textAlign: 'center' }}>
                <div style={{
                  width: 50, height: 50, borderRadius: '50%', background: '#ffd700', color: '#1a2a6c',
                  fontWeight: 900, fontSize: 20, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  margin: '0 auto 14px'
                }}>{s.step}</div>
                <h4 style={{ fontWeight: 700, marginBottom: 6 }}>{s.title}</h4>
                <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.65)', lineHeight: 1.5 }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: '60px 20px', textAlign: 'center', background: 'white' }}>
        <h2 style={{ fontSize: 28, fontWeight: 800, color: '#1a1a2e', marginBottom: 12, fontFamily: 'Georgia, serif' }}>
          Not sure what you need? Let's talk!
        </h2>
        <p style={{ color: '#666', marginBottom: 24, fontSize: 16 }}>
          WhatsApp us your requirements and we'll find the best option for your budget.
        </p>
        <a href="https://wa.me/256750031974?text=Hello%20Frabetco,%20I%20need%20help%20finding%20a%20product" target="_blank" rel="noreferrer" style={{
          display: 'inline-flex', alignItems: 'center', gap: 10,
          background: '#25D366', color: 'white', textDecoration: 'none',
          padding: '14px 32px', borderRadius: 10, fontWeight: 700, fontSize: 16,
          boxShadow: '0 4px 15px rgba(37,211,102,0.3)'
        }}>
          <MessageCircle size={20} /> Chat on WhatsApp
        </a>
      </section>
    </div>
  );
}
