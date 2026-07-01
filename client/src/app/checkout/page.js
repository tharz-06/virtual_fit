'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import api from '../../lib/api';

export default function CheckoutPage() {
    const { user } = useAuth();
    const { cart, cartTotal, clearCart } = useCart();
    const router = useRouter();
    const [address, setAddress] = useState({ street: '', city: '', state: '', zip: '', country: 'India' });
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    useEffect(() => { if (!user) router.push('/login'); }, [user, router]);
    if (!user) return null;

    const items = cart.items || [];
    const tax = Math.round(cartTotal * 0.18);
    const total = cartTotal + tax;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const orderItems = items.map(item => ({
                product: item.product._id,
                name: item.product.name,
                size: item.size,
                color: item.color,
                quantity: item.quantity,
                price: item.product.price
            }));

            await api.post('/orders', {
                items: orderItems,
                totalAmount: total,
                shippingAddress: address,
                paymentId: 'pay_demo_' + Date.now()
            });

            setSuccess(true);
            await clearCart();
        } catch (err) {
            alert(err.response?.data?.message || 'Order failed');
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className="container" style={{ paddingTop: 120, textAlign: 'center', minHeight: '80vh' }}>
                <div className="empty-state animate-fadeInUp">
                    <div className="icon">🎉</div>
                    <h3>Order Placed Successfully!</h3>
                    <p>Thank you for shopping with Freaky Tribes</p>
                    <button className="btn btn-primary" onClick={() => router.push('/products')}>Continue Shopping</button>
                </div>
            </div>
        );
    }

    return (
        <div className="container">
            <div className="checkout-page animate-fadeInUp">
                <div>
                    <h1 style={{ fontSize: '2rem', marginBottom: 32 }}>Checkout</h1>
                    <form onSubmit={handleSubmit}>
                        <div className="checkout-section glass" style={{ padding: 24 }}>
                            <h3>Shipping Address</h3>
                            <div className="form-group">
                                <label>Street Address</label>
                                <input className="form-input" placeholder="123 Main St" value={address.street} onChange={(e) => setAddress({ ...address, street: e.target.value })} required />
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                                <div className="form-group">
                                    <label>City</label>
                                    <input className="form-input" placeholder="Mumbai" value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} required />
                                </div>
                                <div className="form-group">
                                    <label>State</label>
                                    <input className="form-input" placeholder="Maharashtra" value={address.state} onChange={(e) => setAddress({ ...address, state: e.target.value })} required />
                                </div>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                                <div className="form-group">
                                    <label>ZIP Code</label>
                                    <input className="form-input" placeholder="400001" value={address.zip} onChange={(e) => setAddress({ ...address, zip: e.target.value })} required />
                                </div>
                                <div className="form-group">
                                    <label>Country</label>
                                    <input className="form-input" value={address.country} onChange={(e) => setAddress({ ...address, country: e.target.value })} required />
                                </div>
                            </div>
                        </div>

                        <div className="checkout-section glass" style={{ padding: 24, marginTop: 24 }}>
                            <h3>Payment</h3>
                            <div className="glass" style={{ padding: 20, textAlign: 'center', background: 'rgba(155,89,240,0.1)' }}>
                                <p style={{ color: 'var(--text-secondary)', marginBottom: 8 }}>💳 Demo Payment Mode</p>
                                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Payment will be simulated for this demo</p>
                            </div>
                        </div>

                        <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%', marginTop: 24 }} disabled={loading || items.length === 0}>
                            {loading ? 'Processing...' : `Place Order — ₹${total.toLocaleString()}`}
                        </button>
                    </form>
                </div>

                <div className="cart-summary glass">
                    <h3>Order Summary</h3>
                    {items.map(item => (
                        <div key={item._id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, fontSize: '0.9rem' }}>
                            <span>{item.product?.name} × {item.quantity}</span>
                            <span>₹{((item.product?.price || 0) * item.quantity).toLocaleString()}</span>
                        </div>
                    ))}
                    <div className="cart-summary-row" style={{ borderTop: '1px solid var(--border-color)', paddingTop: 12, marginTop: 12 }}>
                        <span>Subtotal</span>
                        <span>₹{cartTotal.toLocaleString()}</span>
                    </div>
                    <div className="cart-summary-row">
                        <span>Shipping</span>
                        <span style={{ color: 'var(--success)' }}>Free</span>
                    </div>
                    <div className="cart-summary-row">
                        <span>Tax (18%)</span>
                        <span>₹{tax.toLocaleString()}</span>
                    </div>
                    <div className="cart-summary-row total">
                        <span>Total</span>
                        <span style={{ color: 'var(--accent-primary)' }}>₹{total.toLocaleString()}</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
