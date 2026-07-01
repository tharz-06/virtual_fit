'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';
import api from '../../lib/api';

export default function AdminPage() {
    const { user } = useAuth();
    const router = useRouter();
    const [stats, setStats] = useState({ totalProducts: 0, totalOrders: 0, totalUsers: 0, revenue: 0 });
    const [products, setProducts] = useState([]);
    const [orders, setOrders] = useState([]);
    const [view, setView] = useState('dashboard');
    const [showAddProduct, setShowAddProduct] = useState(false);
    const [productForm, setProductForm] = useState({
        name: '', description: '', price: '', originalPrice: '', category: 'men',
        subcategory: 'shirts', sizes: 'S,M,L,XL', colors: 'Black,White', brand: 'Freaky Tribes', stock: 10, featured: false
    });
    const [formLoading, setFormLoading] = useState(false);

    useEffect(() => {
        if (!user || user.role !== 'admin') { router.push('/'); return; }
        loadData();
    }, [user, router]);

    const loadData = async () => {
        try {
            const [statsRes, prodsRes, ordersRes] = await Promise.all([
                api.get('/admin/stats'),
                api.get('/products?limit=100'),
                api.get('/admin/orders')
            ]);
            setStats(statsRes.data);
            setProducts(prodsRes.data.products || []);
            setOrders(ordersRes.data);
        } catch (err) { console.error(err); }
    };

    const handleAddProduct = async (e) => {
        e.preventDefault();
        setFormLoading(true);
        try {
            const formData = new FormData();
            Object.entries(productForm).forEach(([k, v]) => {
                if (k === 'sizes' || k === 'colors') formData.append(k, JSON.stringify(v.split(',')));
                else formData.append(k, v);
            });
            await api.post('/admin/products', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
            setShowAddProduct(false);
            setProductForm({ name: '', description: '', price: '', originalPrice: '', category: 'men', subcategory: 'shirts', sizes: 'S,M,L,XL', colors: 'Black,White', brand: 'Freaky Tribes', stock: 10, featured: false });
            loadData();
        } catch (err) { alert(err.response?.data?.message || 'Failed to add product'); }
        finally { setFormLoading(false); }
    };

    const handleDeleteProduct = async (id) => {
        if (!confirm('Delete this product?')) return;
        try { await api.delete(`/admin/products/${id}`); loadData(); }
        catch (err) { alert('Failed to delete product'); }
    };

    const handleOrderStatus = async (orderId, status) => {
        try { await api.put(`/admin/orders/${orderId}`, { orderStatus: status }); loadData(); }
        catch (err) { alert('Failed to update order'); }
    };

    if (!user || user.role !== 'admin') return null;

    return (
        <div className="admin-layout">
            <aside className="admin-sidebar">
                <h3 style={{ marginBottom: 24, fontSize: '1.1rem' }}>Admin Panel</h3>
                {['dashboard', 'products', 'orders'].map(v => (
                    <a key={v} className={view === v ? 'active' : ''} onClick={() => setView(v)} style={{ cursor: 'pointer' }}>
                        {v === 'dashboard' && '📊'} {v === 'products' && '📦'} {v === 'orders' && '🛍'} {v.charAt(0).toUpperCase() + v.slice(1)}
                    </a>
                ))}
                <Link href="/" style={{ marginTop: 'auto', display: 'block', paddingTop: 24 }}>← Back to Store</Link>
            </aside>

            <div className="admin-content animate-fadeInUp">
                {/* DASHBOARD */}
                {view === 'dashboard' && (
                    <>
                        <h2 style={{ marginBottom: 24 }}>Dashboard</h2>
                        <div className="admin-stats">
                            {[
                                { label: 'Total Products', value: stats.totalProducts, icon: '📦' },
                                { label: 'Total Orders', value: stats.totalOrders, icon: '🛍' },
                                { label: 'Total Users', value: stats.totalUsers, icon: '👥' },
                                { label: 'Revenue', value: `₹${stats.revenue?.toLocaleString()}`, icon: '💰' }
                            ].map(s => (
                                <div key={s.label} className="stat-card">
                                    <h4>{s.icon} {s.label}</h4>
                                    <div className="value purple">{s.value}</div>
                                </div>
                            ))}
                        </div>
                    </>
                )}

                {/* PRODUCTS */}
                {view === 'products' && (
                    <>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                            <h2>Products ({products.length})</h2>
                            <button className="btn btn-primary" onClick={() => setShowAddProduct(!showAddProduct)}>
                                {showAddProduct ? '✕ Cancel' : '+ Add Product'}
                            </button>
                        </div>

                        {showAddProduct && (
                            <form onSubmit={handleAddProduct} className="glass" style={{ padding: 24, marginBottom: 24 }}>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                                    <div className="form-group">
                                        <label>Product Name</label>
                                        <input className="form-input" value={productForm.name} onChange={(e) => setProductForm({ ...productForm, name: e.target.value })} required />
                                    </div>
                                    <div className="form-group">
                                        <label>Brand</label>
                                        <input className="form-input" value={productForm.brand} onChange={(e) => setProductForm({ ...productForm, brand: e.target.value })} />
                                    </div>
                                    <div className="form-group">
                                        <label>Price</label>
                                        <input className="form-input" type="number" value={productForm.price} onChange={(e) => setProductForm({ ...productForm, price: e.target.value })} required />
                                    </div>
                                    <div className="form-group">
                                        <label>Original Price</label>
                                        <input className="form-input" type="number" value={productForm.originalPrice} onChange={(e) => setProductForm({ ...productForm, originalPrice: e.target.value })} />
                                    </div>
                                    <div className="form-group">
                                        <label>Category</label>
                                        <select className="form-input" value={productForm.category} onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}>
                                            <option value="men">Men</option>
                                            <option value="women">Women</option>
                                            <option value="kids">Kids</option>
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label>Subcategory</label>
                                        <select className="form-input" value={productForm.subcategory} onChange={(e) => setProductForm({ ...productForm, subcategory: e.target.value })}>
                                            {['shirts', 't-shirts', 'jeans', 'trousers', 'sarees', 'kurtis', 'dresses', 'jackets', 'hoodies', 'shorts', 'skirts', 'lehengas', 'suits', 'ethnic', 'casual', 'formal', 'party', 'streetwear', 'activewear'].map(s => (
                                                <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label>Sizes (comma separated)</label>
                                        <input className="form-input" value={productForm.sizes} onChange={(e) => setProductForm({ ...productForm, sizes: e.target.value })} />
                                    </div>
                                    <div className="form-group">
                                        <label>Colors (comma separated)</label>
                                        <input className="form-input" value={productForm.colors} onChange={(e) => setProductForm({ ...productForm, colors: e.target.value })} />
                                    </div>
                                    <div className="form-group">
                                        <label>Stock</label>
                                        <input className="form-input" type="number" value={productForm.stock} onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })} />
                                    </div>
                                    <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: 8, paddingTop: 28 }}>
                                        <input type="checkbox" checked={productForm.featured} onChange={(e) => setProductForm({ ...productForm, featured: e.target.checked })} />
                                        <label style={{ margin: 0 }}>Featured</label>
                                    </div>
                                </div>
                                <div className="form-group">
                                    <label>Description</label>
                                    <textarea className="form-input" rows="3" value={productForm.description} onChange={(e) => setProductForm({ ...productForm, description: e.target.value })} required />
                                </div>
                                <button type="submit" className="btn btn-primary" disabled={formLoading}>{formLoading ? 'Adding...' : 'Add Product'}</button>
                            </form>
                        )}

                        <table className="data-table">
                            <thead>
                                <tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Featured</th><th>Actions</th></tr>
                            </thead>
                            <tbody>
                                {products.map(p => (
                                    <tr key={p._id}>
                                        <td>{p.name}</td>
                                        <td><span className="badge" style={{ background: 'var(--bg-secondary)' }}>{p.category} / {p.subcategory}</span></td>
                                        <td>₹{p.price?.toLocaleString()}</td>
                                        <td>{p.stock}</td>
                                        <td>{p.featured ? '⭐' : '—'}</td>
                                        <td>
                                            <button className="btn btn-danger btn-sm" onClick={() => handleDeleteProduct(p._id)}>Delete</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </>
                )}

                {/* ORDERS */}
                {view === 'orders' && (
                    <>
                        <h2 style={{ marginBottom: 24 }}>Orders ({orders.length})</h2>
                        <table className="data-table">
                            <thead>
                                <tr><th>Order ID</th><th>Customer</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th><th>Actions</th></tr>
                            </thead>
                            <tbody>
                                {orders.map(o => (
                                    <tr key={o._id}>
                                        <td style={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>{o._id.slice(-8)}</td>
                                        <td>{o.user?.name || 'N/A'}</td>
                                        <td>{o.items?.length}</td>
                                        <td>₹{o.totalAmount?.toLocaleString()}</td>
                                        <td><span className="badge" style={{ background: o.paymentStatus === 'paid' ? 'var(--success)' : 'var(--warning)', color: '#fff' }}>{o.paymentStatus}</span></td>
                                        <td><span className="badge" style={{ background: o.orderStatus === 'delivered' ? 'var(--success)' : 'var(--warning)', color: '#fff' }}>{o.orderStatus}</span></td>
                                        <td>
                                            <select className="form-input" style={{ width: 'auto', padding: '6px 12px', fontSize: '0.8rem' }} value={o.orderStatus}
                                                onChange={(e) => handleOrderStatus(o._id, e.target.value)}>
                                                <option value="processing">Processing</option>
                                                <option value="shipped">Shipped</option>
                                                <option value="delivered">Delivered</option>
                                                <option value="cancelled">Cancelled</option>
                                            </select>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </>
                )}
            </div>
        </div>
    );
}
