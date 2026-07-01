'use client';
import { useState, useEffect, Suspense, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import api from '../../lib/api';
import ProductCard from '../../components/ProductCard';

function ProductsContent() {
    const searchParams = useSearchParams();
    const [products, setProducts] = useState([]);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(true);

    const [filters, setFilters] = useState({
        category: searchParams.get('category') || '',
        subcategory: searchParams.get('subcategory') || '',
        size: '',
        color: '',
        brand: '',
        minPrice: '',
        maxPrice: '',
        sort: 'newest',
        search: ''
    });

    const [showFilters, setShowFilters] = useState(false);

    const fetchProducts = useCallback(async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            Object.entries(filters).forEach(([k, v]) => { if (v) params.append(k, v); });
            params.append('page', page);
            params.append('limit', 12);
            const res = await api.get(`/products?${params.toString()}`);
            setProducts(res.data.products || []);
            setTotal(res.data.total || 0);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, [filters, page]);

    useEffect(() => { fetchProducts(); }, [fetchProducts]);

    // Update filters when URL parameters change (e.g., via Navbar navigation)
    useEffect(() => {
        const cat = searchParams?.get('category') || '';
        const subCat = searchParams?.get('subcategory') || '';
        setFilters(prev => {
            if (prev.category === cat && prev.subcategory === subCat) return prev;
            return { ...prev, category: cat, subcategory: subCat };
        });
    }, [searchParams]);


    const categories = ['', 'men', 'women', 'kids'];
    const subcategories = ['', 'shirts', 't-shirts', 'jeans', 'trousers', 'sarees', 'kurtis', 'dresses', 'jackets', 'hoodies', 'shorts', 'skirts', 'lehengas', 'suits', 'ethnic', 'casual', 'formal', 'party', 'streetwear', 'activewear'];
    const sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '2-3Y', '4-5Y', '6-7Y', '8-9Y', '10-12Y'];
    const colors = ['Black', 'White', 'Red', 'Blue', 'Navy', 'Grey', 'Pink', 'Green', 'Maroon', 'Gold', 'Cream', 'Beige'];

    return (
        <div className="container" style={{ paddingTop: 100 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
                <div>
                    <h1 style={{ fontSize: '2rem', marginBottom: 4 }}>
                        {filters.category ? `${filters.category.charAt(0).toUpperCase()}${filters.category.slice(1)}'s` : 'All'} Collection
                    </h1>
                    <p style={{ color: 'var(--text-secondary)' }}>{total} products found</p>
                </div>
                <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                    <button className="btn btn-secondary btn-sm" onClick={() => setShowFilters(!showFilters)}>
                        {showFilters ? 'Hide' : 'Show'} Filters ⚙
                    </button>
                    <select className="form-input" style={{ width: 'auto' }} value={filters.sort} onChange={(e) => setFilters({ ...filters, sort: e.target.value })}>
                        <option value="newest">Newest</option>
                        <option value="price_asc">Price: Low to High</option>
                        <option value="price_desc">Price: High to Low</option>
                        <option value="rating">Top Rated</option>
                    </select>
                </div>
            </div>

            <div style={{ display: 'flex', gap: 32 }}>
                {/* FILTERS */}
                {showFilters && (
                    <div className="filters-sidebar animate-fadeInUp">
                        <div className="glass" style={{ padding: 24 }}>
                            {/* Search */}
                            <div className="filter-group">
                                <h4>Search</h4>
                                <input className="form-input" placeholder="Search products..." value={filters.search}
                                    onChange={(e) => setFilters({ ...filters, search: e.target.value })} />
                            </div>

                            {/* Category */}
                            <div className="filter-group">
                                <h4>Category</h4>
                                {categories.map(c => (
                                    <label key={c || 'all'} className="filter-checkbox">
                                        <input type="radio" name="category" checked={filters.category === c}
                                            onChange={() => setFilters({ ...filters, category: c })} />
                                        {c ? c.charAt(0).toUpperCase() + c.slice(1) : 'All'}
                                    </label>
                                ))}
                            </div>

                            {/* Subcategory */}
                            <div className="filter-group">
                                <h4>Type</h4>
                                <select className="form-input" value={filters.subcategory}
                                    onChange={(e) => setFilters({ ...filters, subcategory: e.target.value })}>
                                    {subcategories.map(s => (
                                        <option key={s || 'all'} value={s}>{s ? s.charAt(0).toUpperCase() + s.slice(1) : 'All Types'}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Size */}
                            <div className="filter-group">
                                <h4>Size</h4>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                                    {sizes.map(s => (
                                        <button key={s} className={`size-btn ${filters.size === s ? 'active' : ''}`}
                                            style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                                            onClick={() => setFilters({ ...filters, size: filters.size === s ? '' : s })}>
                                            {s}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Color */}
                            <div className="filter-group">
                                <h4>Color</h4>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                                    {colors.map(c => (
                                        <button key={c} className={`color-btn ${filters.color === c ? 'active' : ''}`}
                                            style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                                            onClick={() => setFilters({ ...filters, color: filters.color === c ? '' : c })}>
                                            {c}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Price */}
                            <div className="filter-group">
                                <h4>Price Range</h4>
                                <div className="price-range">
                                    <input className="form-input" type="number" placeholder="Min" style={{ width: '50%' }}
                                        value={filters.minPrice} onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })} />
                                    <span style={{ color: 'var(--text-muted)' }}>–</span>
                                    <input className="form-input" type="number" placeholder="Max" style={{ width: '50%' }}
                                        value={filters.maxPrice} onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })} />
                                </div>
                            </div>

                            <button className="btn btn-primary" style={{ width: '100%' }}
                                onClick={() => setFilters({ category: '', subcategory: '', size: '', color: '', brand: '', minPrice: '', maxPrice: '', sort: 'newest', search: '' })}>
                                Clear All Filters
                            </button>
                        </div>
                    </div>
                )}

                {/* PRODUCT GRID */}
                <div style={{ flex: 1 }}>
                    {loading ? (
                        <div className="products-grid">
                            {Array.from({ length: 8 }).map((_, i) => (
                                <div key={i} className="product-card">
                                    <div className="skeleton" style={{ height: 320 }}></div>
                                    <div style={{ padding: 20 }}>
                                        <div className="skeleton" style={{ height: 14, width: '40%', marginBottom: 8 }}></div>
                                        <div className="skeleton" style={{ height: 18, width: '80%', marginBottom: 8 }}></div>
                                        <div className="skeleton" style={{ height: 20, width: '50%' }}></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : products.length === 0 ? (
                        <div className="empty-state">
                            <div className="icon">🔍</div>
                            <h3>No products found</h3>
                            <p>Try adjusting your filters or search terms</p>
                        </div>
                    ) : (
                        <>
                            <div className="products-grid">
                                {products.map(p => <ProductCard key={p._id} product={p} />)}
                            </div>
                            {total > 12 && (
                                <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginTop: 40 }}>
                                    <button className="btn btn-secondary" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>← Previous</button>
                                    <span style={{ display: 'flex', alignItems: 'center', color: 'var(--text-secondary)' }}>Page {page}</span>
                                    <button className="btn btn-secondary" disabled={products.length < 12} onClick={() => setPage(p => p + 1)}>Next →</button>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}

export default function ProductsPage() {
    return (
        <Suspense fallback={<div className="container" style={{ paddingTop: 100, textAlign: 'center' }}>Loading...</div>}>
            <ProductsContent />
        </Suspense>
    );
}
