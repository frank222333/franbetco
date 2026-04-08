import React, { createContext, useContext, useState, useEffect } from 'react';
import API from '../utils/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // authReady = true once we've verified the token (or found there is none)
  // ProtectedRoute waits for this before deciding to redirect
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('frabetco_token');
    const storedUser = localStorage.getItem('frabetco_user');

    if (!token || !storedUser) {
      // No session at all — ready immediately, user stays null
      setAuthReady(true);
      return;
    }

    // We have a stored token — trust localStorage immediately so the UI
    // doesn't flash the login page, then verify in the background
    try {
      setUser(JSON.parse(storedUser));
    } catch {
      localStorage.removeItem('frabetco_user');
    }

    // Verify the token is still valid against the server
    API.get('/auth/me')
      .then((res) => {
        // Update user with fresh data from server
        setUser(res.data.user);
        localStorage.setItem('frabetco_user', JSON.stringify(res.data.user));
      })
      .catch(() => {
        // Token is invalid or expired — clear session
        localStorage.removeItem('frabetco_token');
        localStorage.removeItem('frabetco_user');
        setUser(null);
      })
      .finally(() => {
        setAuthReady(true);
      });
  }, []);

  const login = async (email, password) => {
    const res = await API.post('/auth/login', { email, password });
    localStorage.setItem('frabetco_token', res.data.token);
    localStorage.setItem('frabetco_user', JSON.stringify(res.data.user));
    setUser(res.data.user);
    return res.data;
  };

  const logout = () => {
    localStorage.removeItem('frabetco_token');
    localStorage.removeItem('frabetco_user');
    setUser(null);
  };

  const isAdmin = user?.role === 'admin';
  const isLoggedIn = !!user;

  return (
    <AuthContext.Provider value={{ user, login, logout, isAdmin, isLoggedIn, authReady }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
