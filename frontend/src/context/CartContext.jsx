import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api } from '../lib/api';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

const EMPTY_CART = { items: [], subtotal: 0, tax: 0, shipping: 0, total: 0 };

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState(EMPTY_CART);
  const [loading, setLoading] = useState(false);
  // Coupon is a client-side preview only (from POST /coupons/validate against
  // the real cart). The order function re-validates and redeems it for real
  // at checkout time - this state never authorizes a discount on its own.
  const [coupon, setCoupon] = useState(null);

  const refreshCart = useCallback(async () => {
    if (!user) {
      setCart(EMPTY_CART);
      setCoupon(null);
      return;
    }
    setLoading(true);
    try {
      const data = await api.get('/cart');
      setCart(data);
      if (data.items.length === 0) setCoupon(null);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const addToCart = useCallback(async (productId, quantity = 1) => {
    const data = await api.post('/cart', { productId, quantity });
    setCart(data);
  }, []);

  const updateQuantity = useCallback(async (itemId, quantity) => {
    const data = await api.patch(`/cart/${itemId}`, { quantity });
    setCart(data);
  }, []);

  const removeItem = useCallback(async (itemId) => {
    const data = await api.delete(`/cart/${itemId}`);
    setCart(data);
    if (data.items.length === 0) setCoupon(null);
  }, []);

  const applyCoupon = useCallback(async (code) => {
    const result = await api.post('/coupons/validate', { code });
    setCoupon(result);
    return result;
  }, []);

  const clearCoupon = useCallback(() => setCoupon(null), []);

  const itemCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);
  // Clamp so a stale preview never shows a discount larger than the current
  // subtotal (e.g. an item was removed after the coupon was applied) - the
  // order function applies the same clamp when it actually redeems it.
  const discount = coupon ? Math.min(coupon.discount, cart.subtotal) : 0;
  const discountedTax = Number(((cart.subtotal - discount) * 0.1).toFixed(2));
  const discountedTotal = Number((cart.subtotal - discount + discountedTax + cart.shipping).toFixed(2));

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        itemCount,
        addToCart,
        updateQuantity,
        removeItem,
        refreshCart,
        coupon,
        discount,
        discountedTax,
        discountedTotal,
        applyCoupon,
        clearCoupon,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components -- hook belongs with its provider
export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within a CartProvider');
  return ctx;
}
