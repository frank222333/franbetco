import React, { createContext, useContext, useState, useEffect } from 'react';
import API from '../utils/api';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { isLoggedIn } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [cartTotal, setCartTotal] = useState(0);

  const fetchCart = async () => {
    if (!isLoggedIn) { setCartItems([]); return; }
    try {
      const res = await API.get('/cart');
      setCartItems(res.data.items);
      setCartTotal(res.data.total);
    } catch {}
  };

  useEffect(() => { fetchCart(); }, [isLoggedIn]);

  const addToCart = async (productId, quantity = 1) => {
    try {
      await API.post('/cart/add', { product_id: productId, quantity });
      toast.success('Added to cart!');
      fetchCart();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to add to cart');
    }
  };

  const updateQuantity = async (itemId, quantity) => {
    try {
      await API.put(`/cart/${itemId}`, { quantity });
      fetchCart();
    } catch {}
  };

  const removeItem = async (itemId) => {
    try {
      await API.delete(`/cart/${itemId}`);
      fetchCart();
    } catch {}
  };

  const cartCount = cartItems.reduce((s, i) => s + i.quantity, 0);

  return (
    <CartContext.Provider value={{ cartItems, cartTotal, cartCount, addToCart, updateQuantity, removeItem, fetchCart }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
