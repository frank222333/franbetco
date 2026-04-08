import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { ShoppingCart, Menu, X, User, LogOut, Settings, Package, ChevronDown } from 'lucide-react';

export default function Navbar() {
  const { user, logout, isAdmin, isLoggedIn } = useAuth();
  const { cartCount } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
    setDropdownOpen(false);
  };

  return (
    <nav style={{
      background: 'linear-gradient(135deg, #0f1b4c 0%, #1a2a6c 60%, #b21f1f 100%)',
      boxShadow: '0 2px 20px rgba(0,0,0,0.3)',
      position: 'sticky', top: 0, zIndex: 1000
    }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 }}>
        {/* Logo */}
        <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            background: 'white', borderRadius: 8, width: 36, height: 36,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 900, color: '#1a2a6c', fontSize: 14, letterSpacing: -1
          }}>FB</div>
          <span style={{ color: 'white', fontWeight: 800, fontSize: 20, letterSpacing: 1, fontFamily: 'Georgia, serif' }}>
            Frabetco<span style={{ color: '#ffd700' }}>.ug</span>
          </span>
        </Link>

        {/* Desktop Nav Links */}
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }} className="desktop-nav">
          {[
            { to: '/products', label: 'All Products' },
            { to: '/products?category=used-computers', label: 'Used Computers' },
            { to: '/products?category=new-computers', label: 'New Computers' },
            { to: '/products?category=phone-accessories', label: 'Accessories' },
            { to: '/contact', label: 'Contact' },
          ].map(link => (
            <Link key={link.to} to={link.to} style={{
              color: 'rgba(255,255,255,0.85)', textDecoration: 'none',
              padding: '6px 12px', borderRadius: 6, fontSize: 14, fontWeight: 500,
              transition: 'all 0.2s', whiteSpace: 'nowrap'
            }}
              onMouseEnter={e => e.target.style.background = 'rgba(255,255,255,0.15)'}
              onMouseLeave={e => e.target.style.background = 'transparent'}
            >{link.label}</Link>
          ))}
        </div>

        {/* Right Side */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {/* Cart */}
          {isLoggedIn && !isAdmin && (
            <Link to="/cart" style={{ position: 'relative', color: 'white', textDecoration: 'none' }}>
              <ShoppingCart size={24} />
              {cartCount > 0 && (
                <span style={{
                  position: 'absolute', top: -8, right: -8,
                  background: '#ffd700', color: '#1a2a6c', borderRadius: '50%',
                  width: 18, height: 18, fontSize: 11, fontWeight: 800,
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>{cartCount}</span>
              )}
            </Link>
          )}

          {/* User Dropdown or Auth Buttons */}
          {isLoggedIn ? (
            <div style={{ position: 'relative' }}>
              <button onClick={() => setDropdownOpen(!dropdownOpen)} style={{
                display: 'flex', alignItems: 'center', gap: 8,
                background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.3)',
                color: 'white', padding: '6px 12px', borderRadius: 8, cursor: 'pointer',
                fontSize: 14, fontWeight: 600
              }}>
                <User size={16} />
                <span style={{ maxWidth: 100, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {user?.full_name?.split(' ')[0]}
                </span>
                <ChevronDown size={14} />
              </button>
              {dropdownOpen && (
                <div style={{
                  position: 'absolute', right: 0, top: '110%',
                  background: 'white', borderRadius: 10, boxShadow: '0 8px 30px rgba(0,0,0,0.15)',
                  minWidth: 180, overflow: 'hidden', zIndex: 100
                }}>
                  {isAdmin ? (
                    <>
                      <Link to="/admin" onClick={() => setDropdownOpen(false)} style={dropdownItemStyle}>
                        <Settings size={15} /> Admin Panel
                      </Link>
                    </>
                  ) : (
                    <>
                      <Link to="/dashboard" onClick={() => setDropdownOpen(false)} style={dropdownItemStyle}>
                        <Package size={15} /> My Orders
                      </Link>
                      <Link to="/dashboard/profile" onClick={() => setDropdownOpen(false)} style={dropdownItemStyle}>
                        <User size={15} /> Profile
                      </Link>
                    </>
                  )}
                  <button onClick={handleLogout} style={{ ...dropdownItemStyle, width: '100%', textAlign: 'left', border: 'none', borderTop: '1px solid #f0f0f0', color: '#e53e3e' }}>
                    <LogOut size={15} /> Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', gap: 8 }}>
              <Link to="/login" style={{
                color: 'white', textDecoration: 'none', padding: '7px 16px',
                border: '1px solid rgba(255,255,255,0.5)', borderRadius: 8, fontSize: 14, fontWeight: 600
              }}>Login</Link>
              <Link to="/register" style={{
                background: '#ffd700', color: '#1a2a6c', textDecoration: 'none',
                padding: '7px 16px', borderRadius: 8, fontSize: 14, fontWeight: 700
              }}>Register</Link>
            </div>
          )}

          {/* Mobile hamburger */}
          <button onClick={() => setMobileOpen(!mobileOpen)} style={{
            display: 'none', background: 'none', border: 'none', color: 'white', cursor: 'pointer'
          }} className="mobile-menu-btn">
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div style={{ background: '#0f1b4c', borderTop: '1px solid rgba(255,255,255,0.1)', padding: '12px 20px' }}>
          {[
            { to: '/products', label: 'All Products' },
            { to: '/products?category=used-computers', label: 'Used Computers' },
            { to: '/products?category=new-computers', label: 'New Computers' },
            { to: '/products?category=phone-accessories', label: 'Accessories' },
            { to: '/contact', label: 'Contact' },
          ].map(link => (
            <Link key={link.to} to={link.to} onClick={() => setMobileOpen(false)} style={{
              display: 'block', color: 'rgba(255,255,255,0.85)', textDecoration: 'none',
              padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.07)', fontSize: 15
            }}>{link.label}</Link>
          ))}
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .desktop-nav { display: none !important; }
          .mobile-menu-btn { display: block !important; }
        }
      `}</style>
    </nav>
  );
}

const dropdownItemStyle = {
  display: 'flex', alignItems: 'center', gap: 10,
  padding: '11px 16px', color: '#333', textDecoration: 'none',
  fontSize: 14, fontWeight: 500, background: 'none', cursor: 'pointer',
  transition: 'background 0.15s',
};
