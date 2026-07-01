import Link from 'next/link';

export default function Footer() {
    return (
        <footer className="footer">
            <div className="container">
                <div className="footer-grid">
                    <div>
                        <div className="footer-brand">FREAKY TRIBES</div>
                        <p className="footer-desc">
                            Where fashion meets technology. Experience the future of shopping with our AI-powered virtual try-on system. Discover your style, your way.
                        </p>
                    </div>
                    <div>
                        <h4>Shop</h4>
                        <ul>
                            <li><Link href="/products?category=men">Men</Link></li>
                            <li><Link href="/products?category=women">Women</Link></li>
                            <li><Link href="/products?category=kids">Kids</Link></li>
                            <li><Link href="/products?featured=true">Featured</Link></li>
                        </ul>
                    </div>
                    <div>
                        <h4>Company</h4>
                        <ul>
                            <li><Link href="#">About Us</Link></li>
                            <li><Link href="#">Careers</Link></li>
                            <li><Link href="#">Contact</Link></li>
                            <li><Link href="#">Blog</Link></li>
                        </ul>
                    </div>
                    <div>
                        <h4>Support</h4>
                        <ul>
                            <li><Link href="#">FAQ</Link></li>
                            <li><Link href="#">Shipping</Link></li>
                            <li><Link href="#">Returns</Link></li>
                            <li><Link href="#">Privacy Policy</Link></li>
                        </ul>
                    </div>
                </div>
                <div className="footer-bottom">
                    © 2026 Freaky Tribes. All rights reserved. Made with 🖤
                </div>
            </div>
        </footer>
    );
}
