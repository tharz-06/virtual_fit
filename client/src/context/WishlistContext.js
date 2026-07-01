'use client';
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../lib/api';
import { useAuth } from './AuthContext';

const WishlistContext = createContext();

export function WishlistProvider({ children }) {
    const { user } = useAuth();
    const [wishlist, setWishlist] = useState({ products: [] });
    const [loading, setLoading] = useState(false);

    const fetchWishlist = useCallback(async () => {
        if (!user) { setWishlist({ products: [] }); return; }
        try {
            setLoading(true);
            const res = await api.get('/wishlist');
            setWishlist(res.data);
        } catch (err) {
            if (err.response?.status !== 401) {
                console.error('Fetch wishlist error:', err);
            }
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => { fetchWishlist(); }, [fetchWishlist]);

    const toggleWishlist = async (productId) => {
        if (!user) return false;
        try {
            const res = await api.post('/wishlist', { productId });
            setWishlist(res.data);
            return true;
        } catch (err) {
            console.error('Toggle wishlist error:', err);
            return false;
        }
    };

    const isInWishlist = (productId) => {
        return wishlist.products?.some(p => (p._id || p) === productId) || false;
    };

    return (
        <WishlistContext.Provider value={{ wishlist, loading, toggleWishlist, isInWishlist, fetchWishlist }}>
            {children}
        </WishlistContext.Provider>
    );
}

export const useWishlist = () => useContext(WishlistContext);
