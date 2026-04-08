import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, MessageCircle } from 'lucide-react';

export default function Footer() {
  return (
    <footer style={{
      background: 'linear-gradient(135deg, #0f1b4c 0%, #1a2a6c 100%)',
      color: 'rgba(255,255,255,0.85)',
      marginTop: 'auto', paddingTop: 48
    }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 20px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 40 }}>
        {/* Brand */}
        <div>
          <div style={{ fontFamily: 'Georgia, serif', fontSize: 24, fontWeight: 800, color: 'white', marginBottom: 12 }}>
            Frabetco<span style={{ color: '#ffd700' }}>.ug</span>
          </div>
          <p style={{ fontSize: 14, lineHeight: 1.7, color: 'rgba(255,255,255,0.65)', marginBottom: 16 }}>
            Your trusted source for quality computers and phone accessories in Uganda. Used & new devices at the best prices.
          </p>
          <a href="https://wa.me/256750031974" target="_blank" rel="noreferrer" style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            background: '#25D366', color: 'white', textDecoration: 'none',
            padding: '8px 16px', borderRadius: 8, fontSize: 14, fontWeight: 600
          }}>
            <MessageCircle size={16} /> WhatsApp Us
          </a>
        </div>

        {/* Categories */}
        <div>
          <h4 style={{ color: '#ffd700', fontWeight: 700, marginBottom: 16, fontSize: 14, textTransform: 'uppercase', letterSpacing: 1 }}>Categories</h4>
          {[
            { to: '/products?category=used-computers', label: 'Used Computers' },
            { to: '/products?category=new-computers', label: 'Brand New Computers' },
            { to: '/products?category=phone-accessories', label: 'Chargers & Cables' },
            { to: '/products?category=phone-accessories', label: 'Earphones & Headsets' },
            { to: '/products?category=phone-accessories', label: 'Phone Cases' },
            { to: '/products?category=phone-accessories', label: 'Screen Protectors' },
          ].map(l => (
            <Link key={l.label} to={l.to} style={{
              display: 'block', color: 'rgba(255,255,255,0.65)', textDecoration: 'none',
              padding: '4px 0', fontSize: 14, transition: 'color 0.2s'
            }}
              onMouseEnter={e => e.target.style.color = '#ffd700'}
              onMouseLeave={e => e.target.style.color = 'rgba(255,255,255,0.65)'}
            >{l.label}</Link>
          ))}
        </div>

        {/* Quick Links */}
        <div>
          <h4 style={{ color: '#ffd700', fontWeight: 700, marginBottom: 16, fontSize: 14, textTransform: 'uppercase', letterSpacing: 1 }}>Quick Links</h4>
          {[
            { to: '/products', label: 'Shop Now' },
            { to: '/contact', label: 'Contact Us' },
            { to: '/register', label: 'Create Account' },
            { to: '/login', label: 'Sign In' },
            { to: '/dashboard', label: 'My Orders' },
          ].map(l => (
            <Link key={l.label} to={l.to} style={{
              display: 'block', color: 'rgba(255,255,255,0.65)', textDecoration: 'none',
              padding: '4px 0', fontSize: 14
            }}
              onMouseEnter={e => e.target.style.color = '#ffd700'}
              onMouseLeave={e => e.target.style.color = 'rgba(255,255,255,0.65)'}
            >{l.label}</Link>
          ))}
        </div>

        {/* Contact */}
        <div>
          <h4 style={{ color: '#ffd700', fontWeight: 700, marginBottom: 16, fontSize: 14, textTransform: 'uppercase', letterSpacing: 1 }}>Contact Info</h4>
          {[
            { icon: <MapPin size={15} />, text: 'Kampala, Uganda\nNear Nakumatt Oasis' },
            { icon: <Phone size={15} />, text: '+256 070 850 4714 (Airtel)\n+256 078 315 6375 (MTN)' },
            { icon: <Mail size={15} />, text: 'frankjah08@gmail.com' },
          ].map((c, i) => (
            <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 12, alignItems: 'flex-start' }}>
              <span style={{ color: '#ffd700', marginTop: 2, flexShrink: 0 }}>{c.icon}</span>
              <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.65)', lineHeight: 1.6, whiteSpace: 'pre-line' }}>{c.text}</span>
            </div>
          ))}
          <div style={{ marginTop: 16 }}>
            <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', marginBottom: 8 }}>Business Hours</p>
            <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.7)' }}>Mon–Sat: 8am – 7pm</p>
            <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.7)' }}>Sun: 10am – 4pm</p>
          </div>
        </div>
      </div>

      <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', marginTop: 40, padding: '20px', textAlign: 'center', fontSize: 13, color: 'rgba(255,255,255,0.4)' }}>
        © {new Date().getFullYear()} Frabetco.ug — All rights reserved. | Prices in Uganda Shillings (UGX) | Powered by Frabetco Technologies
      </div>
    </footer>
  );
}
