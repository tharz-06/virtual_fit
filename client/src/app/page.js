'use client';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import api from '../lib/api';
import ProductCard from '../components/ProductCard';

export default function HomePage() {
  const [featured, setFeatured] = useState([]);

  useEffect(() => {
    api.get('/products?featured=true&limit=8')
      .then(res => setFeatured(res.data.products || []))
      .catch(() => { });
  }, []);

  return (
    <>
      {/* HERO */}
      <section className="hero">
        <div className="hero-glow hero-glow-1"></div>
        <div className="hero-glow hero-glow-2"></div>
        <div className="hero-content animate-fadeInUp">
          <div className="hero-badge">
            ✨ <span>AI-Powered Fashion</span> — Try Before You Buy
          </div>
          <h1>
            Unleash Your<br />
            <span className="gradient">Freaky Style</span>
          </h1>
          <p>
            Discover premium fashion collections with our revolutionary AI virtual try-on.
            See how clothes fit you in real-time before purchasing.
          </p>
          <div className="hero-actions">
            <Link href="/products" className="btn btn-primary btn-lg">
              Explore Collection →
            </Link>
            <Link href="/tryon" className="btn btn-secondary btn-lg">
              ✨ Virtual Try-On
            </Link>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="section">
        <div className="container">
          <h2 className="section-title">Shop by Category</h2>
          <div className="categories-grid">
            {[
              { 
                name: 'Men', 
                desc: 'Shirts, T-Shirts, Jackets & more', 
                cat: 'men', 
                gradient: 'linear-gradient(135deg, rgba(26, 26, 46, 0.85), rgba(22, 33, 62, 0.7))', 
                image: '/images/categories/men.png' 
              },
              { 
                name: 'Women', 
                desc: 'Sarees, Dresses, Kurtis & more', 
                cat: 'women', 
                gradient: 'linear-gradient(135deg, rgba(45, 27, 54, 0.85), rgba(26, 26, 46, 0.7))', 
                image: '/images/categories/women.png' 
              },
              { 
                name: 'Kids', 
                desc: 'Cute & Trendy outfits for little ones', 
                cat: 'kids', 
                gradient: 'linear-gradient(135deg, rgba(27, 45, 54, 0.85), rgba(26, 26, 46, 0.7))', 
                image: 'https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?q=80&w=1000' 
              },
            ].map(({ name, desc, cat, gradient, image }) => (
              <Link href={`/products?category=${cat}`} key={cat}>
                <div className="category-card">
                  <div 
                    className="category-card-bg" 
                    style={{ 
                      backgroundImage: `${gradient}, url(${image})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center'
                    }}
                  ></div>
                  <div className="category-card-content">
                    <h3>{name}</h3>
                    <p>{desc}</p>
                    <span style={{ color: 'var(--accent-primary)', fontWeight: 600, marginTop: 12, display: 'inline-block' }}>
                      Shop Now →
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* AI TRY-ON BANNER */}
      <section className="section" style={{ background: 'radial-gradient(ellipse at center, rgba(155,89,240,0.1) 0%, transparent 70%)' }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <h2 className="section-title">AI Virtual Try-On ✨</h2>
          <p style={{ color: 'var(--text-secondary)', maxWidth: 600, margin: '0 auto 32px', fontSize: '1.1rem' }}>
            Use your camera or upload a photo. Our AI detects your body posture and
            overlays the selected outfit for a realistic virtual fitting experience.
          </p>
          <div style={{ display: 'flex', gap: 24, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 40 }}>
            {[
              { icon: '📸', title: 'Capture or Upload', desc: 'Use your camera or select a photo' },
              { icon: '🤖', title: 'AI Pose Detection', desc: 'Body landmarks detected in real-time' },
              { icon: '👗', title: 'Virtual Fitting', desc: 'Dress mapped onto your body shape' },
            ].map(({ icon, title, desc }) => (
              <div key={title} className="glass" style={{ padding: 32, width: 240, textAlign: 'center' }}>
                <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>{icon}</div>
                <h4 style={{ marginBottom: 8 }}>{title}</h4>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{desc}</p>
              </div>
            ))}
          </div>
          <Link href="/tryon" className="btn btn-primary btn-lg">Try It Now →</Link>
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      {featured.length > 0 && (
        <section className="section">
          <div className="container">
            <h2 className="section-title">Featured Products</h2>
            <div className="products-grid">
              {featured.map(p => <ProductCard key={p._id} product={p} />)}
            </div>
            <div style={{ textAlign: 'center', marginTop: 40 }}>
              <Link href="/products" className="btn btn-secondary btn-lg">View All Products →</Link>
            </div>
          </div>
        </section>
      )}

      {/* STATS BANNER */}
      <section className="section">
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 24, textAlign: 'center' }}>
            {[
              { value: '10K+', label: 'Happy Customers' },
              { value: '500+', label: 'Products' },
              { value: '50+', label: 'Brands' },
              { value: '4.8', label: 'Average Rating' },
            ].map(({ value, label }) => (
              <div key={label} className="glass" style={{ padding: 32 }}>
                <div style={{ fontSize: '2.5rem', fontWeight: 800, fontFamily: 'var(--font-display)', background: 'var(--accent-gradient)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{value}</div>
                <div style={{ color: 'var(--text-secondary)', marginTop: 8 }}>{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
