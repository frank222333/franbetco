import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  timeout: 15000,
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('frabetco_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// FIXED: Only redirect to login on 401 for auth/me verification calls.
// Never auto-redirect on background data calls — that caused the admin
// dashboard to kick itself out the moment any API call returned 401.
API.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err.response?.status;
    const url = err.config?.url || '';

    // Only force logout if the token verification endpoint itself says 401
    // (i.e. /auth/me) — NOT on every background fetch like /admin/stats
    if (status === 401 && url.includes('/auth/me')) {
      localStorage.removeItem('frabetco_token');
      localStorage.removeItem('frabetco_user');
      window.location.href = '/login';
    }

    return Promise.reject(err);
  }
);

export default API;
