'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';
import api from '../../lib/api';
import ProductCard from '../../components/ProductCard';

export default function WishlistPage() {
    const { user } = useAuth();
    const router = useRouter();
    const [wishlist, setWishlist] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) { router.push('/login'); return; }
        api.get('/wishlist')
            .then(res => setWishlist(res.data.products || []))
            .catch(() => { })
            .finally(() => setLoading(false));
    }, [user, router]);

    const removeFromWishlist = async (productId) => {
        try {
            const res = await api.post('/wishlist', { productId });
            setWishlist(res.data.products || []);
        } catch (err) { console.error(err); }
    };

    if (!user) return null;

    return (
        <div className="container" style={{ paddingTop: 100, minHeight: '80vh' }}>
            <h1 style={{ fontSize: '2rem', marginBottom: 24 }}>My Wishlist ({wishlist.length})</h1>
            {loading ? (
                <div className="products-grid">
                    {Array.from({ length: 4 }).map((_, i) => (
                        <div key={i} className="product-card"><div className="skeleton" style={{ height: 320 }}></div></div>
                    ))}
                </div>
            ) : wishlist.length === 0 ? (
                <div className="empty-state">
                    <div className="icon">♡</div>
                    <h3>Your wishlist is empty</h3>
                    <p>Save your favorite items here</p>
                    <Link href="/products" className="btn btn-primary">Browse Products</Link>
                </div>
            ) : (
                <div className="products-grid">
                    {wishlist.map(p => (
                        <ProductCard key={p._id} product={p} onWishlist={removeFromWishlist} isWished={true} />
                    ))}
                </div>
            )}
        </div>
    );
}
