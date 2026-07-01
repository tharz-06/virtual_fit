'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import api from '../lib/api';
import ProductImage from './ProductImage';

export default function ProductCard({ product, onWishlist }) {
    const router = useRouter();
    const { user } = useAuth();
    const { addToCart } = useCart();
    const { toggleWishlist, isInWishlist } = useWishlist();
    const [adding, setAdding] = useState(false);

    const discount = product.originalPrice
        ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
        : 0;

    const handleCardClick = () => {
        router.push(`/products/${product._id}`);
    };

    const handleWishlist = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!user) {
            router.push('/login');
            return;
        }
        try {
            await toggleWishlist(product._id);
            if (onWishlist) onWishlist(product._id);
        } catch (err) { console.error(err); }
    };

    const isWished = isInWishlist(product._id);

    const handleTryOn = (e) => {
        e.preventDefault();
        e.stopPropagation();
        router.push(`/tryon?product=${product._id}`);
    };

    const handleAddToCart = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!user) {
            router.push('/login');
            return;
        }
        setAdding(true);
        try {
            await addToCart(product, 1);
            setTimeout(() => setAdding(false), 1000);
        } catch (err) {
            console.error(err);
            setAdding(false);
        }
    };

    return (
        <div onClick={handleCardClick} className="product-card animate-fadeInUp" style={{ cursor: 'pointer' }}>
            <div className="product-card-image">
                <ProductImage product={product} size="medium" />
                
                <div className="product-card-badges">
                    {discount > 0 && <span className="badge badge-sale">-{discount}% Off</span>}
                    {product.featured && <span className="badge badge-featured">Best Seller</span>}
                </div>

                <div className="product-card-actions">
                    <button 
                        className={`btn-action-icon ${isWished ? 'active' : ''}`} 
                        onClick={handleWishlist} 
                        title={isWished ? 'Remove from wishlist' : 'Add to wishlist'}
                    >
                        {isWished ? '❤️' : '♡'}
                    </button>
                    <button 
                        className="btn-action-icon" 
                        onClick={handleTryOn} 
                        title="Virtual Try-On"
                    >
                        ✨
                    </button>
                </div>

                <button 
                    className={`product-card-quick-add ${adding ? 'adding' : ''}`}
                    onClick={handleAddToCart}
                    disabled={adding}
                >
                    {adding ? 'Adding...' : '+ Add to Bag'}
                </button>
            </div>

            <div className="product-card-body">
                <p className="product-card-brand">{product.brand || 'Freaky Tribes'}</p>
                <h3 className="product-card-name" title={product.name}>{product.name}</h3>
                
                <div className="product-card-price">
                    <span className="current">₹{product.price?.toLocaleString()}</span>
                    {product.originalPrice && (
                        <span className="original">₹{product.originalPrice?.toLocaleString()}</span>
                    )}
                </div>

                <div className="product-card-rating">
                    <span className="stars">
                        {'★'.repeat(Math.round(product.rating || 0))}{'☆'.repeat(5 - Math.round(product.rating || 0))}
                    </span>
                    <span className="count">({product.numReviews || 0})</span>
                </div>
            </div>
        </div>
    );
}
