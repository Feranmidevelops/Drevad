import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api } from '../lib/api';
import { useAuth } from './AuthContext';

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const refreshWishlist = useCallback(async () => {
    if (!user) {
      setItems([]);
      return;
    }
    setLoading(true);
    try {
      const { items } = await api.get('/wishlist');
      setItems(items);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refreshWishlist();
  }, [refreshWishlist]);

  const addToWishlist = useCallback(async (productId) => {
    const { items } = await api.post('/wishlist', { productId });
    setItems(items);
  }, []);

  const removeFromWishlist = useCallback(async (productId) => {
    const { items } = await api.delete(`/wishlist/${productId}`);
    setItems(items);
  }, []);

  const isWishlisted = useCallback(
    (productId) => items.some((item) => item.product.id === productId),
    [items]
  );

  return (
    <WishlistContext.Provider
      value={{ items, loading, itemCount: items.length, addToWishlist, removeFromWishlist, isWishlisted, refreshWishlist }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components -- hook belongs with its provider
export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within a WishlistProvider');
  return ctx;
}
