'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import api from '../../lib/api';

export default function ProfilePage() {
    const { user, logout } = useAuth();
    const router = useRouter();
    const [profile, setProfile] = useState(null);
    const [orders, setOrders] = useState([]);
    const [editing, setEditing] = useState(false);
    const [form, setForm] = useState({ name: '', phone: '' });

    useEffect(() => {
        if (!user) { router.push('/login'); return; }
        api.get('/auth/me').then(res => { setProfile(res.data); setForm({ name: res.data.name, phone: res.data.phone || '' }); }).catch(() => { });
        api.get('/orders').then(res => setOrders(res.data)).catch(() => { });
    }, [user, router]);

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            await api.put('/auth/profile', form);
            setProfile({ ...profile, ...form });
            setEditing(false);
        } catch (err) { alert('Update failed'); }
    };

    if (!user) return null;

    return (
        <div className="profile-page container animate-fadeInUp" style={{ minHeight: '80vh', paddingBottom: 60 }}>
            <div className="profile-header">
                <div className="profile-avatar">{user.name?.[0]?.toUpperCase()}</div>
                <div>
                    <h2>{user.name}</h2>
                    <p style={{ color: 'var(--text-secondary)' }}>{user.email}</p>
                    <span className="badge" style={{ background: user.role === 'admin' ? 'var(--accent-gradient)' : 'var(--bg-secondary)', color: '#fff', marginTop: 4 }}>{user.role}</span>
                </div>
            </div>

            <div className="glass" style={{ padding: 24, marginBottom: 32 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                    <h3>Profile Info</h3>
                    <button className="btn btn-secondary btn-sm" onClick={() => setEditing(!editing)}>{editing ? 'Cancel' : 'Edit'}</button>
                </div>
                {editing ? (
                    <form onSubmit={handleUpdate}>
                        <div className="form-group">
                            <label>Name</label>
                            <input className="form-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                        </div>
                        <div className="form-group">
                            <label>Phone</label>
                            <input className="form-input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                        </div>
                        <button type="submit" className="btn btn-primary btn-sm">Save Changes</button>
                    </form>
                ) : (
                    <div>
                        <p><strong>Name:</strong> {profile?.name}</p>
                        <p><strong>Email:</strong> {profile?.email}</p>
                        <p><strong>Phone:</strong> {profile?.phone || 'Not set'}</p>
                    </div>
                )}
            </div>

            <div className="glass" style={{ padding: 24 }}>
                <h3 style={{ marginBottom: 16 }}>Order History</h3>
                {orders.length === 0 ? (
                    <p style={{ color: 'var(--text-secondary)' }}>No orders yet</p>
                ) : (
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Order ID</th>
                                <th>Date</th>
                                <th>Items</th>
                                <th>Total</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {orders.map(o => (
                                <tr key={o._id}>
                                    <td style={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>{o._id.slice(-8)}</td>
                                    <td>{new Date(o.createdAt).toLocaleDateString()}</td>
                                    <td>{o.items?.length || 0}</td>
                                    <td>₹{o.totalAmount?.toLocaleString()}</td>
                                    <td><span className="badge" style={{ background: o.orderStatus === 'delivered' ? 'var(--success)' : 'var(--warning)', color: '#fff' }}>{o.orderStatus}</span></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            <button className="btn btn-danger" style={{ marginTop: 24 }} onClick={() => { logout(); router.push('/'); }}>Logout</button>
        </div>
    );
}
