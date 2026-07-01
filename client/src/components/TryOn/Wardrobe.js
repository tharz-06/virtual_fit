import React from 'react';

const styles = {
    productGrid: { 
        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12, 
        overflowY: 'auto', paddingRight: 8, paddingBottom: 24, flex: 1 
    },
    productCard: (isActive) => ({
        background: isActive ? 'rgba(155, 89, 240, 0.15)' : 'rgba(26,26,46,0.6)',
        border: `1px solid ${isActive ? '#9b59f0' : 'rgba(255,255,255,0.05)'}`,
        borderRadius: 16, padding: 12, cursor: 'pointer', transition: 'all 0.3s',
        backdropFilter: 'blur(10px)'
    })
};

export default function Wardrobe({ products, selectedProduct, onSelect }) {
    const [filter, setFilter] = React.useState('all');
    const [searchQuery, setSearchQuery] = React.useState('');

    const getProductImageUrl = (p) => {
        if (!p.images?.[0]) return null;
        return p.images[0].startsWith('/') ? `http://127.0.0.1:5000${p.images[0]}` : p.images[0];
    };

    const filteredProducts = products.filter(p => {
        const matchesCat = filter === 'all' || p.category === filter;
        const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                              p.subcategory.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCat && matchesSearch;
    });

    const filterBtn = (id, label) => (
        <button 
            onClick={() => setFilter(id)}
            style={{ 
                padding: '6px 14px', borderRadius: 20, fontSize: '0.75rem', fontWeight: 600, border: 'none',
                background: filter === id ? 'var(--accent-primary)' : 'rgba(255,255,255,0.08)',
                color: filter === id ? '#fff' : 'var(--text-secondary)',
                cursor: 'pointer', transition: 'all 0.2s', whiteSpace: 'nowrap',
                boxShadow: filter === id ? '0 4px 15px rgba(155, 89, 240, 0.4)' : 'none'
            }}
        >
            {label}
        </button>
    );

    return (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, gap: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
                <h3 style={{ fontSize: '1.2rem', margin: 0 }}>Digital Wardrobe</h3>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{filteredProducts.length} items</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ position: 'relative' }}>
                    <input 
                        type="text" 
                        placeholder="Search products..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        style={{ 
                            width: '100%', padding: '10px 16px', borderRadius: 12, background: 'rgba(255,255,255,0.05)',
                            border: '1px solid rgba(255,255,255,0.1)', color: '#fff', fontSize: '0.85rem', outline: 'none'
                        }}
                    />
                    <span style={{ position: 'absolute', right: 12, top: 10, opacity: 0.5 }}>🔍</span>
                </div>
                <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4, scrollbarWidth: 'none' }}>
                    {filterBtn('all', 'ALL')}
                    {filterBtn('men', 'MEN')}
                    {filterBtn('women', 'WOMEN')}
                    {filterBtn('kids', 'KIDS')}
                </div>
            </div>
            
            <div style={styles.productGrid}>
                {filteredProducts.map(p => (
                    <div 
                        key={p._id} 
                        style={styles.productCard(selectedProduct?._id === p._id)}
                        onClick={() => onSelect(p)}
                        onMouseEnter={(e) => { if(selectedProduct?._id !== p._id) e.currentTarget.style.borderColor = 'rgba(155, 89, 240, 0.5)' }}
                        onMouseLeave={(e) => { if(selectedProduct?._id !== p._id) e.currentTarget.style.borderColor = 'rgba(255,255,255,0.05)' }}
                    >
                        <div style={{ width: '100%', aspectRatio: '1/1', borderRadius: 8, overflow: 'hidden', marginBottom: 10, background: '#12121a' }}>
                            {p.images?.[0] ? (
                                <img src={getProductImageUrl(p)} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} loading="lazy" />
                            ) : null}
                        </div>
                        <div style={{ fontSize: '0.85rem', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>₹{p.price?.toLocaleString()}</div>
                    </div>
                ))}
            </div>
        </div>
    );
}
