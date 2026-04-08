import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import API from '../utils/api';

const inputStyle = {
  width: '100%', padding: '12px 14px',
  border: '2px solid #e5e7eb', borderRadius: 10, fontSize: 15,
  outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.2s',
  fontFamily: 'inherit'
};

export function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await login(email, password);
      toast.success(`Welcome back, ${data.user.full_name.split(' ')[0]}!`);
      navigate(data.user.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Login failed');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px', background: '#f8f9ff' }}>
      <div style={{ background: 'white', borderRadius: 20, boxShadow: '0 8px 40px rgba(0,0,0,0.1)', padding: '44px 40px', width: '100%', maxWidth: 440 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontFamily: 'Georgia, serif', fontSize: 26, fontWeight: 800, color: '#1a2a6c', marginBottom: 6 }}>
            Frabetco<span style={{ color: '#b21f1f' }}>.ug</span>
          </div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: '#1a1a2e', margin: 0 }}>Welcome back</h1>
          <p style={{ color: '#888', marginTop: 6 }}>Sign in to your account</p>
        </div>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label style={{ display: 'block', fontWeight: 700, marginBottom: 6, fontSize: 14, color: '#333' }}>Email Address</label>
            <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
              style={inputStyle} placeholder="you@example.com"
              onFocus={e => e.target.style.borderColor = '#1a2a6c'}
              onBlur={e => e.target.style.borderColor = '#e5e7eb'}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontWeight: 700, marginBottom: 6, fontSize: 14, color: '#333' }}>Password</label>
            <input type="password" required value={password} onChange={e => setPassword(e.target.value)}
              style={inputStyle} placeholder="••••••••"
              onFocus={e => e.target.style.borderColor = '#1a2a6c'}
              onBlur={e => e.target.style.borderColor = '#e5e7eb'}
            />
          </div>
          <button type="submit" disabled={loading} style={{
            background: 'linear-gradient(135deg, #1a2a6c, #b21f1f)', color: 'white',
            border: 'none', borderRadius: 10, padding: '13px', cursor: 'pointer',
            fontWeight: 800, fontSize: 16, marginTop: 4,
            opacity: loading ? 0.7 : 1
          }}>{loading ? 'Signing in...' : 'Sign In'}</button>
        </form>
        <p style={{ textAlign: 'center', marginTop: 24, color: '#888', fontSize: 14 }}>
          Don't have an account?{' '}
          <Link to="/register" style={{ color: '#1a2a6c', fontWeight: 700, textDecoration: 'none' }}>Create one</Link>
        </p>
      </div>
    </div>
  );
}

export function Register() {
  const [form, setForm] = useState({ full_name: '', email: '', phone: '', location: '', password: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) return toast.error('Passwords do not match');
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters');
    setLoading(true);
    try {
      await API.post('/auth/register', {
        full_name: form.full_name, email: form.email,
        phone: form.phone, location: form.location, password: form.password
      });
      setDone(true);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Registration failed');
    } finally { setLoading(false); }
  };

  if (done) return (
    <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div style={{ background: 'white', borderRadius: 20, padding: 48, textAlign: 'center', maxWidth: 460, boxShadow: '0 8px 40px rgba(0,0,0,0.1)' }}>
        <div style={{ fontSize: 64, marginBottom: 16 }}>🎉</div>
        <h2 style={{ fontSize: 24, fontWeight: 800, color: '#1a1a2e', marginBottom: 12 }}>Registration Successful!</h2>
        <p style={{ color: '#555', lineHeight: 1.6, marginBottom: 24 }}>
          Your account is pending approval. The Frabetco admin will review and activate your account soon. You'll be able to login once approved.
        </p>
        <Link to="/login" style={{ background: '#1a2a6c', color: 'white', textDecoration: 'none', padding: '12px 28px', borderRadius: 10, fontWeight: 700, display: 'inline-block' }}>
          Go to Login
        </Link>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px', background: '#f8f9ff' }}>
      <div style={{ background: 'white', borderRadius: 20, boxShadow: '0 8px 40px rgba(0,0,0,0.1)', padding: '44px 40px', width: '100%', maxWidth: 520 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontFamily: 'Georgia, serif', fontSize: 24, fontWeight: 800, color: '#1a2a6c', marginBottom: 6 }}>
            Frabetco<span style={{ color: '#b21f1f' }}>.ug</span>
          </div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: '#1a1a2e', margin: 0 }}>Create Account</h1>
          <p style={{ color: '#888', marginTop: 6 }}>Join thousands of happy customers</p>
        </div>
        <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          {[
            { label: 'Full Name', key: 'full_name', type: 'text', placeholder: 'John Doe', full: true },
            { label: 'Email Address', key: 'email', type: 'email', placeholder: 'you@example.com' },
            { label: 'Phone Number', key: 'phone', type: 'tel', placeholder: '+256 7XX XXX XXX' },
            { label: 'Location', key: 'location', type: 'text', placeholder: 'Kampala, Ntinda', full: true },
            { label: 'Password', key: 'password', type: 'password', placeholder: '6+ characters' },
            { label: 'Confirm Password', key: 'confirm', type: 'password', placeholder: 'Repeat password' },
          ].map(f => (
            <div key={f.key} style={{ gridColumn: f.full ? '1 / -1' : undefined }}>
              <label style={{ display: 'block', fontWeight: 700, marginBottom: 6, fontSize: 13, color: '#333' }}>{f.label}</label>
              <input type={f.type} required value={form[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.value })}
                style={inputStyle} placeholder={f.placeholder}
                onFocus={e => e.target.style.borderColor = '#1a2a6c'}
                onBlur={e => e.target.style.borderColor = '#e5e7eb'}
              />
            </div>
          ))}
          <div style={{ gridColumn: '1 / -1' }}>
            <button type="submit" disabled={loading} style={{
              width: '100%', background: 'linear-gradient(135deg, #1a2a6c, #b21f1f)', color: 'white',
              border: 'none', borderRadius: 10, padding: '13px', cursor: 'pointer',
              fontWeight: 800, fontSize: 16, opacity: loading ? 0.7 : 1
            }}>{loading ? 'Creating Account...' : 'Create Account'}</button>
          </div>
        </form>
        <p style={{ textAlign: 'center', marginTop: 20, color: '#888', fontSize: 14 }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: '#1a2a6c', fontWeight: 700, textDecoration: 'none' }}>Sign in</Link>
        </p>
        <p style={{ textAlign: 'center', marginTop: 10, fontSize: 12, color: '#bbb', lineHeight: 1.5 }}>
          ⚠️ Accounts require admin approval before you can log in.
        </p>
      </div>
    </div>
  );
}
