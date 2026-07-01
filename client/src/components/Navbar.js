'use client';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useState } from 'react';

export default function Navbar() {
    const { user, logout } = useAuth();
    const { cartCount } = useCart();
    const { wishlist } = useWishlist();
    const [mobileOpen, setMobileOpen] = useState(false);

    const wishlistCount = wishlist.products?.length || 0;

    return (
        <nav className="navbar">
            <div className="navbar-inner">
                <Link href="/" className="navbar-brand">FREAKY TRIBES</Link>
                <ul className="navbar-links" style={mobileOpen ? { display: 'flex', position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'var(--bg-primary)', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: '24px', zIndex: 999 } : {}}>
                    {mobileOpen && <li style={{ position: 'absolute', top: '20px', right: '20px' }}><button onClick={() => setMobileOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text-primary)', fontSize: '1.5rem', cursor: 'pointer' }}>✕</button></li>}
                    <li><Link href="/products?category=men" onClick={() => setMobileOpen(false)}>Men</Link></li>
                    <li><Link href="/products?category=women" onClick={() => setMobileOpen(false)}>Women</Link></li>
                    <li><Link href="/products?category=kids" onClick={() => setMobileOpen(false)}>Kids</Link></li>
                    <li><Link href="/tryon" onClick={() => setMobileOpen(false)}>Try On ✨</Link></li>
                    {user?.role === 'admin' && <li><Link href="/admin" onClick={() => setMobileOpen(false)}>Admin</Link></li>}
                </ul>
                <div className="navbar-actions">
                    <Link href="/wishlist" className="navbar-cart btn-icon" title="Wishlist">
                        {wishlistCount > 0 ? '❤️' : '♡'}
                        {wishlistCount > 0 && <span className="navbar-cart-count">{wishlistCount}</span>}
                    </Link>
                    <Link href="/cart" className="navbar-cart btn-icon" title="Cart">
                        🛒
                        {cartCount > 0 && <span className="navbar-cart-count">{cartCount}</span>}
                    </Link>
                    {user ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <Link href="/profile" className="btn btn-secondary btn-sm">{user.name?.split(' ')[0]}</Link>
                            <button onClick={logout} className="btn-icon" title="Logout">⏻</button>
                        </div>
                    ) : (
                        <Link href="/login" className="btn btn-primary btn-sm">Login</Link>
                    )}
                    <button className="mobile-menu-btn" onClick={() => setMobileOpen(true)}>☰</button>
                </div>
            </div>
        </nav>
    );
}
