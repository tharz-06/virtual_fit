'use client';
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../lib/api';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export function CartProvider({ children }) {
    const { user } = useAuth();
    const [cart, setCart] = useState({ items: [] });
    const [loading, setLoading] = useState(false);

    const fetchCart = useCallback(async () => {
        if (!user) { setCart({ items: [] }); return; }
        try {
            setLoading(true);
            const res = await api.get('/cart');
            setCart(res.data);
        } catch (err) {
            if (err.response?.status !== 401) {
                console.error('Fetch cart error:', err);
            }
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => { fetchCart(); }, [fetchCart]);

    const addToCart = async (target, size, color, quantity = 1) => {
        try {
            // Handle being called with either product object or productId
            const productId = typeof target === 'object' ? target._id : target;
            const pSize = size || (typeof target === 'object' ? target.sizes?.[0] : null) || 'M';
            const pColor = color || (typeof target === 'object' ? target.colors?.[0] : null) || 'Mixed';
            
            const res = await api.post('/cart', { 
                productId, 
                size: pSize, 
                color: pColor, 
                quantity: quantity || 1 
            });
            setCart(res.data);
        } catch (err) {
            console.error('Add to cart error:', err);
            throw err;
        }
    };

    const updateQuantity = async (itemId, quantity) => {
        try {
            const res = await api.put(`/cart/${itemId}`, { quantity });
            setCart(res.data);
        } catch (err) {
            console.error('Update quantity error:', err);
        }
    };

    const removeItem = async (itemId) => {
        try {
            const res = await api.delete(`/cart/${itemId}`);
            setCart(res.data);
        } catch (err) {
            console.error('Remove item error:', err);
        }
    };

    const clearCart = async () => {
        try {
            await api.delete('/cart');
            setCart({ items: [] });
        } catch (err) {
            console.error('Clear cart error:', err);
        }
    };

    const cartCount = cart.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;
    const cartTotal = cart.items?.reduce((sum, item) => sum + (item.product?.price || 0) * item.quantity, 0) || 0;

    return (
        <CartContext.Provider value={{ cart, cartCount, cartTotal, loading, addToCart, updateQuantity, removeItem, clearCart, fetchCart }}>
            {children}
        </CartContext.Provider>
    );
}

export const useCart = () => useContext(CartContext);
