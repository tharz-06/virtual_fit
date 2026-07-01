/* eslint-disable @next/next/no-img-element */
'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import Link from 'next/link';

export default function CartPage() {
    const { user } = useAuth();
    const { cart, cartTotal, updateQuantity, removeItem } = useCart();
    const router = useRouter();

    useEffect(() => {
        if (!user) router.push('/login');
    }, [user, router]);

    if (!user) return null;

    const items = cart.items || [];

    return (
        <div className="container">
            <div className="cart-page animate-fadeInUp">
                <div>
                    <h1 style={{ fontSize: '2rem', marginBottom: 24 }}>Shopping Cart ({items.length})</h1>
                    {items.length === 0 ? (
                        <div className="empty-state">
                            <div className="icon">🛒</div>
                            <h3>Your cart is empty</h3>
                            <p>Discover something freaky today!</p>
                            <Link href="/products" className="btn btn-primary">Shop Now</Link>
                        </div>
                    ) : (
                        items.map(item => (
                            <div key={item._id} className="cart-item">
                                <div className="cart-item-image" style={{
                                    overflow: 'hidden', background: 'var(--bg-secondary)'
                                }}>
                                    {item.product?.images?.[0] ? (
                                        <img src={item.product.images[0]} alt={item.product?.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    ) : (
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', fontSize: '2.5rem' }}>👕</div>
                                    )}
                                </div>
                                <div className="cart-item-info">
                                    <div>
                                        <Link href={`/products/${item.product?._id}`} className="cart-item-name">{item.product?.name}</Link>
                                        <div className="cart-item-meta">Size: {item.size} | Color: {item.color}</div>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div className="cart-quantity">
                                            <button onClick={() => updateQuantity(item._id, item.quantity - 1)}>−</button>
                                            <span>{item.quantity}</span>
                                            <button onClick={() => updateQuantity(item._id, item.quantity + 1)}>+</button>
                                        </div>
                                        <div className="cart-item-price">₹{((item.product?.price || 0) * item.quantity).toLocaleString()}</div>
                                        <button className="btn-icon" onClick={() => removeItem(item._id)} title="Remove" style={{ color: 'var(--danger)' }}>🗑</button>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {items.length > 0 && (
                    <div className="cart-summary glass">
                        <h3>Order Summary</h3>
                        <div className="cart-summary-row">
                            <span>Subtotal ({items.reduce((s, i) => s + i.quantity, 0)} items)</span>
                            <span>₹{cartTotal.toLocaleString()}</span>
                        </div>
                        <div className="cart-summary-row">
                            <span>Shipping</span>
                            <span style={{ color: 'var(--success)' }}>Free</span>
                        </div>
                        <div className="cart-summary-row">
                            <span>Tax (18% GST)</span>
                            <span>₹{Math.round(cartTotal * 0.18).toLocaleString()}</span>
                        </div>
                        <div className="cart-summary-row total">
                            <span>Total</span>
                            <span style={{ color: 'var(--accent-primary)' }}>₹{Math.round(cartTotal * 1.18).toLocaleString()}</span>
                        </div>
                        <Link href="/checkout" className="btn btn-primary btn-lg" style={{ width: '100%', marginTop: 16 }}>
                            Proceed to Checkout →
                        </Link>
                        <Link href="/products" className="btn btn-secondary" style={{ width: '100%', marginTop: 8 }}>
                            Continue Shopping
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
}
