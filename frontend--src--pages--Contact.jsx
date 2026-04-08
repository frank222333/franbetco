import React, { useState } from 'react';
import { Phone, MessageCircle, Mail, MapPin, Clock } from 'lucide-react';
import API from '../utils/api';
import toast from 'react-hot-toast';

export default function Contact() {
  const [form, setForm] = useState({ customer_name: '', customer_phone: '', customer_email: '', product_name: 'General Inquiry', proposed_price: '0', message: '' });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      await API.post('/bargain', form);
      setSent(true);
      toast.success('Message sent! We\'ll get back to you soon.');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to send message');
    } finally { setSending(false); }
  };

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '48px 20px' }}>
      <div style={{ textAlign: 'center', marginBottom: 48 }}>
        <h1 style={{ fontSize: 36, fontWeight: 800, color: '#1a1a2e', fontFamily: 'Georgia, serif', marginBottom: 10 }}>
          Get in Touch
        </h1>
        <p style={{ fontSize: 17, color: '#666', maxWidth: 500, margin: '0 auto' }}>
          Visit us in Kampala, WhatsApp us, or send a message below. We're here to help!
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40 }}>
        {/* Contact Info */}
        <div>
          <h2 style={{ fontWeight: 800, fontSize: 22, marginBottom: 24, color: '#1a1a2e' }}>Contact Details</h2>

          {[
            { icon: <Phone size={22} color="#1a2a6c" />, title: 'Phone Numbers', details: ['+256 070 850 4714 (Airtel)', '+256 078 315 6375 (MTN)'] },
            { icon: <MessageCircle size={22} color="#25D366" />, title: 'WhatsApp', details: ['+256 075 003 1974', 'Available 8am – 8pm daily'] },
            { icon: <Mail size={22} color="#b21f1f" />, title: 'Email', details: ['frankjah08@gmail.com'] },
            { icon: <MapPin size={22} color="#dc2626" />, title: 'Physical Location', details: ['Kampala, Uganda', 'Near Nakumatt Oasis Mall'] },
            { icon: <Clock size={22} color="#d97706" />, title: 'Business Hours', details: ['Mon–Sat: 8:00am – 7:00pm', 'Sunday: 10:00am – 4:00pm'] },
          ].map(c => (
            <div key={c.title} style={{ display: 'flex', gap: 16, marginBottom: 24, alignItems: 'flex-start' }}>
              <div style={{ background: '#f8f9ff', borderRadius: 12, padding: 14, flexShrink: 0 }}>
                {c.icon}
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 15, color: '#1a1a2e', marginBottom: 4 }}>{c.title}</div>
                {c.details.map(d => <div key={d} style={{ color: '#666', fontSize: 14 }}>{d}</div>)}
              </div>
            </div>
          ))}

          <a href="https://wa.me/256750031974?text=Hello%20Frabetco!" target="_blank" rel="noreferrer" style={{
            display: 'inline-flex', alignItems: 'center', gap: 10,
            background: '#25D366', color: 'white', textDecoration: 'none',
            padding: '13px 28px', borderRadius: 12, fontWeight: 700, fontSize: 15,
            boxShadow: '0 4px 15px rgba(37,211,102,0.3)', marginTop: 8
          }}>
            <MessageCircle size={20} /> Open WhatsApp Chat
          </a>
        </div>

        {/* Contact Form */}
        <div style={{ background: 'white', borderRadius: 20, padding: 32, boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
          {sent ? (
            <div style={{ textAlign: 'center', padding: '40px 20px' }}>
              <div style={{ fontSize: 60, marginBottom: 16 }}>✅</div>
              <h3 style={{ fontWeight: 800, color: '#1a1a2e', marginBottom: 10 }}>Message Sent!</h3>
              <p style={{ color: '#666', lineHeight: 1.6, marginBottom: 20 }}>
                Thank you for reaching out. We'll contact you on <strong>{form.customer_phone}</strong> within a few hours.
              </p>
              <button onClick={() => { setSent(false); setForm({ customer_name: '', customer_phone: '', customer_email: '', product_name: 'General Inquiry', proposed_price: '0', message: '' }); }} style={{
                background: '#1a2a6c', color: 'white', border: 'none', borderRadius: 8, padding: '10px 24px', cursor: 'pointer', fontWeight: 700
              }}>Send Another</button>
            </div>
          ) : (
            <>
              <h3 style={{ fontWeight: 800, marginBottom: 6, color: '#1a1a2e', fontSize: 20 }}>Send Us a Message</h3>
              <p style={{ color: '#888', marginBottom: 24, fontSize: 14 }}>For inquiries, bargaining, or any questions.</p>
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {[
                  { label: 'Your Name *', key: 'customer_name', type: 'text', placeholder: 'Full name', required: true },
                  { label: 'Phone Number *', key: 'customer_phone', type: 'tel', placeholder: '+256 7XX XXX XXX', required: true },
                  { label: 'Email (Optional)', key: 'customer_email', type: 'email', placeholder: 'your@email.com' },
                  { label: 'Product / Subject', key: 'product_name', type: 'text', placeholder: 'What are you interested in?' },
                ].map(f => (
                  <div key={f.key}>
                    <label style={lStyle}>{f.label}</label>
                    <input type={f.type} required={f.required} value={form[f.key]}
                      onChange={e => setForm({ ...form, [f.key]: e.target.value })}
                      style={iStyle} placeholder={f.placeholder}
                      onFocus={e => e.target.style.borderColor = '#1a2a6c'}
                      onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                    />
                  </div>
                ))}
                <div>
                  <label style={lStyle}>Your Message *</label>
                  <textarea required value={form.message} onChange={e => setForm({ ...form, message: e.target.value })}
                    style={{ ...iStyle, height: 100, resize: 'vertical' }}
                    placeholder="Tell us what you need..."
                    onFocus={e => e.target.style.borderColor = '#1a2a6c'}
                    onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                  />
                </div>
                <button type="submit" disabled={sending} style={{
                  background: 'linear-gradient(135deg, #1a2a6c, #b21f1f)', color: 'white',
                  border: 'none', borderRadius: 10, padding: '13px', cursor: 'pointer',
                  fontWeight: 800, fontSize: 16, opacity: sending ? 0.7 : 1
                }}>{sending ? 'Sending...' : 'Send Message'}</button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

const lStyle = { display: 'block', fontWeight: 700, marginBottom: 6, fontSize: 13, color: '#444' };
const iStyle = { width: '100%', padding: '11px 13px', border: '2px solid #e5e7eb', borderRadius: 9, fontSize: 14, boxSizing: 'border-box', outline: 'none', fontFamily: 'inherit', transition: 'border-color 0.2s' };
