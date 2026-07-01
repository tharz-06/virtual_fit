'use client';
import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { useAuth } from '../../../context/AuthContext';
import { useCart } from '../../../context/CartContext';
import { useWishlist } from '../../../context/WishlistContext';
import api from '../../../lib/api';
import StarRating from '../../../components/StarRating';
import ProductImage from '../../../components/ProductImage';

export default function ProductDetailPage({ params }) {
    const resolvedParams = use(params);
    const { id } = resolvedParams;
    const { user } = useAuth();
    const { addToCart } = useCart();
    const { toggleWishlist, isInWishlist } = useWishlist();

    const [product, setProduct] = useState(null);
    const [selectedSize, setSelectedSize] = useState('');
    const [selectedColor, setSelectedColor] = useState('');
    const [reviews, setReviews] = useState([]);
    const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
    const [addedToCart, setAddedToCart] = useState(false);
    const [loading, setLoading] = useState(true);
    const [activeImg, setActiveImg] = useState(0);

    const router = useRouter();

    useEffect(() => {
        api.get(`/products/${id}`)
            .then(res => {
                setProduct(res.data);
                if (res.data.sizes?.length) setSelectedSize(res.data.sizes[0]);
                if (res.data.colors?.length) setSelectedColor(res.data.colors[0]);
            })
            .catch(() => { })
            .finally(() => setLoading(false));

        api.get(`/reviews/${id}`).then(res => setReviews(res.data)).catch(() => { });
    }, [id]);

    const handleAddToCart = async () => {
        if (!user) {
            router.push('/login');
            return;
        }
        try {
            await addToCart(product._id, selectedSize, selectedColor);
            setAddedToCart(true);
            setTimeout(() => setAddedToCart(false), 2000);
        } catch (err) { console.error(err); }
    };

    const handleWishlist = async () => {
        if (!user) {
            router.push('/login');
            return;
        }
        await toggleWishlist(product._id);
    };

    const isWished = isInWishlist(id);

    const handleReview = async (e) => {
        e.preventDefault();
        if (!user) {
            router.push('/login');
            return;
        }
        try {
            await api.post(`/reviews/${id}`, reviewForm);
            const res = await api.get(`/reviews/${id}`);
            setReviews(res.data);
            setReviewForm({ rating: 5, comment: '' });
        } catch (err) { alert(err.response?.data?.message || 'Review failed'); }
    };

    if (loading) return (
        <div className="container" style={{ paddingTop: 100, textAlign: 'center' }}>
            <div className="skeleton" style={{ height: 500, maxWidth: 900, margin: '0 auto', borderRadius: 16 }}></div>
        </div>
    );

    if (!product) return (
        <div className="container" style={{ paddingTop: 100, textAlign: 'center' }}>
            <h2>Product not found</h2>
            <Link href="/products" className="btn btn-primary" style={{ marginTop: 16 }}>Back to Products</Link>
        </div>
    );

    const discount = product.originalPrice
        ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) : 0;

    const imageUrl = product.images?.[activeImg] || product.images?.[0] || '';

    return (
        <div className="container product-detail animate-fadeInUp">
            {/* IMAGE SECTION */}
            <div className="product-detail-image">
                <div style={{ width: '100%', borderRadius: 'var(--radius-lg)', overflow: 'hidden', position: 'relative' }}>
                    <ProductImage product={product} size="large" imageIndex={activeImg} />
                    
                    <button 
                        onClick={handleWishlist}
                        style={{
                            position: 'absolute', top: 20, right: 20, 
                            width: 50, height: 50, borderRadius: '50%',
                            background: isWished ? 'rgba(231, 76, 60, 0.9)' : 'rgba(0,0,0,0.4)',
                            border: 'none', color: '#fff', fontSize: '1.5rem',
                            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                            backdropFilter: 'blur(10px)', transition: 'all 0.3s', zIndex: 10,
                            boxShadow: '0 4px 15px rgba(0,0,0,0.3)'
                        }}
                    >
                        {isWished ? '❤️' : '♡'}
                    </button>
                    
                    {discount > 0 && <span className="product-badge" style={{ top: 20, left: 20 }}>-{discount}%</span>}
                </div>
                
                {/* Thumbnails */}
                {product.images?.length > 1 && (
                    <div style={{ display: 'flex', gap: 12, marginTop: 16, overflowX: 'auto', paddingBottom: 8 }}>
                        {product.images.map((img, idx) => (
                            <div 
                                key={idx} 
                                onClick={() => setActiveImg(idx)}
                                style={{ 
                                    width: 80, height: 80, borderRadius: 12, overflow: 'hidden', 
                                    cursor: 'pointer', border: `2px solid ${activeImg === idx ? 'var(--accent-primary)' : 'transparent'}`,
                                    transition: 'all 0.2s', flexShrink: 0, opacity: activeImg === idx ? 1 : 0.6
                                }}
                            >
                                <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* INFO SECTION */}
            <div className="product-info">
                <span className="badge" style={{ background: 'var(--bg-secondary)', marginBottom: 8, display: 'inline-block' }}>{product.category} / {product.subcategory}</span>
                <h1>{product.name}</h1>
                <div className="product-brand" style={{ color: 'var(--accent-primary)', fontWeight: 700, fontSize: '0.9rem', marginBottom: 8 }}>{product.brand}</div>
                <div className="product-rating" style={{ margin: '8px 0' }}>
                    <StarRating rating={product.rating} size={20} readOnly />
                    <span style={{ marginLeft: 8, color: 'var(--text-muted)' }}>({product.numReviews} reviews)</span>
                </div>
                <div className="product-price-row" style={{ fontSize: '1.5rem', margin: '16px 0', display: 'flex', alignItems: 'baseline', gap: 12 }}>
                    <span className="price" style={{ color: '#fff', fontWeight: 800 }}>₹{product.price?.toLocaleString()}</span>
                    {product.originalPrice && <span className="original-price" style={{ fontSize: '1.1rem', textDecoration: 'line-through', opacity: 0.5 }}>₹{product.originalPrice?.toLocaleString()}</span>}
                </div>
                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 24 }}>{product.description}</p>

                {/* SIZE SELECTOR */}
                {product.sizes?.length > 0 && (
                    <div style={{ marginBottom: 16 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                            <label style={{ fontWeight: 600 }}>Select Size</label>
                            <span style={{ fontSize: '0.8rem', color: 'var(--accent-secondary)', cursor: 'pointer' }}>Size Guide</span>
                        </div>
                        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                            {product.sizes.map(s => (
                                <button key={s} onClick={() => setSelectedSize(s)} 
                                    className={`size-btn ${selectedSize === s ? 'active' : ''}`}
                                    style={{ minWidth: 50, height: 45, borderRadius: 10 }}
                                >
                                    {s}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* COLOR SELECTOR */}
                {product.colors?.length > 0 && (
                    <div style={{ marginBottom: 24 }}>
                        <label style={{ fontWeight: 600, marginBottom: 10, display: 'block' }}>Color: <span style={{ color: 'var(--text-secondary)' }}>{selectedColor}</span></label>
                        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                            {product.colors.map(c => (
                                <button key={c} onClick={() => setSelectedColor(c)} 
                                    className={`color-btn ${selectedColor === c ? 'active' : ''}`}
                                    style={{ padding: '8px 16px', borderRadius: 10 }}>
                                    {c}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                <div style={{ 
                    padding: '12px 16px', borderRadius: 12, background: 'rgba(255,255,255,0.03)', 
                    border: '1px solid rgba(255,255,255,0.05)', marginBottom: 24, fontSize: '0.9rem' 
                }}>
                    <span style={{ color: product.stock > 0 ? '#2ecc71' : '#e74c3c', fontWeight: 600 }}>
                        {product.stock > 0 ? `● In Stock (${product.stock} units)` : '● Out of Stock'}
                    </span>
                    <span style={{ marginLeft: 15, color: 'var(--text-muted)' }}>| Free express shipping</span>
                </div>

                {/* ACTIONS */}
                <div className="product-actions" style={{ display: 'flex', gap: 16 }}>
                    <button className="btn btn-primary btn-lg" onClick={handleAddToCart} disabled={!product.stock} style={{ flex: 1.5, height: 56 }}>
                        {addedToCart ? '✓ Unit Added' : '🛒 Add to Bag'}
                    </button>
                    <Link href={`/tryon?product=${product._id}`} className="btn btn-secondary btn-lg" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', height: 56 }}>
                        ✨ AI Try-On
                    </Link>
                </div>
                {!user && <p style={{ color: 'var(--accent-secondary)', fontSize: '0.8rem', marginTop: 12, textAlign: 'center' }}>Login to start shopping</p>}
            </div>

            {/* REVIEWS SECTION */}
            <div className="reviews-section" style={{ gridColumn: '1 / -1', marginTop: 40 }}>
                <h2>Reviews ({reviews.length})</h2>

                {user && (
                    <form onSubmit={handleReview} className="review-form glass" style={{ padding: 24, marginBottom: 24 }}>
                        <h4>Write a Review</h4>
                        <StarRating rating={reviewForm.rating} onRate={(r) => setReviewForm({ ...reviewForm, rating: r })} size={28} />
                        <textarea className="form-input" rows="3" placeholder="Share your experience..." value={reviewForm.comment}
                            onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })} required style={{ marginTop: 12 }} />
                        <button type="submit" className="btn btn-primary btn-sm" style={{ marginTop: 12 }}>Submit Review</button>
                    </form>
                )}

                {reviews.length === 0 ? (
                    <p style={{ color: 'var(--text-secondary)' }}>No reviews yet. Be the first!</p>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        {reviews.map(r => (
                            <div key={r._id} className="review-item glass" style={{ padding: 20 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                                    <strong>{r.user?.name || 'Anonymous'}</strong>
                                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{new Date(r.createdAt).toLocaleDateString()}</span>
                                </div>
                                <StarRating rating={r.rating} size={16} readOnly />
                                <p style={{ marginTop: 8, color: 'var(--text-secondary)' }}>{r.comment}</p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
