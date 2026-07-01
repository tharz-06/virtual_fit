'use client';
import { AuthProvider } from '../context/AuthContext';
import { CartProvider } from '../context/CartContext';
import { WishlistProvider } from '../context/WishlistContext';
import Navbar from './Navbar';
import Footer from './Footer';

export default function ClientLayout({ children }) {
    return (
        <AuthProvider>
            <CartProvider>
                <WishlistProvider>
                    <Navbar />
                    <main>{children}</main>
                    <Footer />
                </WishlistProvider>
            </CartProvider>
        </AuthProvider>
    );
}
