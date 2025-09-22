import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './Dashboard.css';

const Dashboard = () => {
    const [user, setUser] = useState(null);
    const [activeTab, setActiveTab] = useState('overview');
    const [recentOrders, setRecentOrders] = useState([]);
    const [wishlistItems, setWishlistItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [addingToCart, setAddingToCart] = useState({});

    useEffect(() => {
        fetchUserData();
        fetchRecentOrders();
        fetchWishlist();
    }, []);

    const fetchUserData = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get('http://localhost:3000/api/auth/profile', {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response.data.success) {
                setUser(response.data.data.user);
            }
        } catch (error) {
            console.error('Error fetching user data:', error);
        }
    };

    const fetchRecentOrders = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get('http://localhost:3000/api/orders', {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response.data.success && response.data.data.orders) {
                setRecentOrders(response.data.data.orders.slice(0, 5));
            } else {
                setRecentOrders([]);
            }
        } catch (error) {
            console.error('Error fetching orders:', error);
            setRecentOrders([]);
        } finally {
            setLoading(false);
        }
    };

    const fetchWishlist = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get('http://localhost:3000/api/wishlist', {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response.data.success && response.data.data.wishlist && response.data.data.wishlist.items) {
                setWishlistItems(response.data.data.wishlist.items);
            } else {
                setWishlistItems([]);
            }
        } catch (error) {
            console.error('Error fetching wishlist:', error);
            setWishlistItems([]);
        }
    };

    const getOrderStatusColor = (status) => {
        switch (status) {
            case 'delivered': return '#10b981';
            case 'shipped': return '#3b82f6';
            case 'processing': return '#f59e0b';
            case 'cancelled': return '#ef4444';
            default: return '#6b7280';
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const addToCart = async (product) => {
        setAddingToCart(prev => ({ ...prev, [product._id]: true }));
        try {
            const token = localStorage.getItem('token');
            const response = await axios.post(
                'http://localhost:3000/api/cart/add',
                {
                    productId: product._id,
                    quantity: 1,
                    customization: {}
                },
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );
            if (response.data.success) {
                alert('Added to cart successfully!');
            }
        } catch (error) {
            console.error('Error adding to cart:', error);
            alert('Failed to add to cart. Please try again.');
        } finally {
            setAddingToCart(prev => ({ ...prev, [product._id]: false }));
        }
    };

    const removeFromWishlist = async (productId) => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.delete(
                `http://localhost:3000/api/wishlist/${productId}`,
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );
            if (response.data.success) {
                setWishlistItems(prev => prev.filter(item => item._id !== productId));
                alert('Removed from wishlist!');
            }
        } catch (error) {
            console.error('Error removing from wishlist:', error);
            alert('Failed to remove from wishlist. Please try again.');
        }
    };

    const tabs = [
        { id: 'overview', label: 'Overview', icon: '📊' },
        { id: 'orders', label: 'Orders', icon: '📦' },
        { id: 'wishlist', label: 'Wishlist', icon: '❤️' },
        { id: 'profile', label: 'Profile', icon: '👤' },
        { id: 'settings', label: 'Settings', icon: '⚙️' }
    ];

    if (loading) {
        return (
            <div className="dashboard-loading">
                <div className="loading-spinner"></div>
                <p>Loading your dashboard...</p>
            </div>
        );
    }

    return (
        <div className="dashboard-container">
            <div className="dashboard-header">
                <h1>Welcome back, {user?.firstName || 'Valued Customer'}! 👑</h1>
                <p>Manage your jewelry collection and account</p>
            </div>

            <div className="dashboard-content">
                {/* Sidebar Navigation */}
                <div className="dashboard-sidebar">
                    <div className="user-profile-card">
                        <div className="user-avatar">
                            <span>{user?.firstName?.[0] || '👤'}</span>
                        </div>
                        <div className="user-info">
                            <h3>{user?.firstName} {user?.lastName}</h3>
                            <p>{user?.email}</p>
                            <div className="loyalty-badge">
                                <span className="badge-icon">👑</span>
                                <span>Gold Member</span>
                            </div>
                        </div>
                    </div>

                    <nav className="dashboard-nav">
                        {tabs.map(tab => (
                            <button
                                key={tab.id}
                                className={`nav-item ${activeTab === tab.id ? 'active' : ''}`}
                                onClick={() => setActiveTab(tab.id)}
                            >
                                <span className="nav-icon">{tab.icon}</span>
                                <span className="nav-label">{tab.label}</span>
                            </button>
                        ))}
                    </nav>
                </div>

                {/* Main Content */}
                <div className="dashboard-main">
                    {activeTab === 'overview' && (
                        <div className="overview-section">
                            <div className="stats-grid">
                                <div className="stat-card">
                                    <div className="stat-icon">📦</div>
                                    <div className="stat-content">
                                        <h3>Total Orders</h3>
                                        <p className="stat-number">{recentOrders?.length || 0}</p>
                                    </div>
                                </div>
                                <div className="stat-card">
                                    <div className="stat-icon">❤️</div>
                                    <div className="stat-content">
                                        <h3>Wishlist Items</h3>
                                        <p className="stat-number">{wishlistItems?.length || 0}</p>
                                    </div>
                                </div>
                                <div className="stat-card">
                                    <div className="stat-icon">💎</div>
                                    <div className="stat-content">
                                        <h3>Loyalty Points</h3>
                                        <p className="stat-number">2,450</p>
                                    </div>
                                </div>
                                <div className="stat-card">
                                    <div className="stat-icon">⭐</div>
                                    <div className="stat-content">
                                        <h3>Reviews Written</h3>
                                        <p className="stat-number">8</p>
                                    </div>
                                </div>
                            </div>

                            <div className="recent-activity">
                                <h2>Recent Activity</h2>
                                <div className="activity-list">
                                    {(recentOrders || []).slice(0, 3).map((order, index) => (
                                        <div key={order._id || index} className="activity-item">
                                            <div className="activity-icon">📦</div>
                                            <div className="activity-content">
                                                <p>Order #{order.orderNumber || '12345'} was {order.status}</p>
                                                <span className="activity-date">{formatDate(order.createdAt)}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'orders' && (
                        <div className="orders-section">
                            <div className="section-header">
                                <h2>Your Orders</h2>
                                <Link to="/orders" className="view-all-btn">View All Orders</Link>
                            </div>
                            <div className="orders-list">
                                {recentOrders && recentOrders.length > 0 ? (
                                    (recentOrders || []).map((order, index) => (
                                        <div key={order._id || index} className="order-card">
                                            <div className="order-header">
                                                <div className="order-info">
                                                    <h3>Order #{order.orderNumber || '12345'}</h3>
                                                    <p className="order-date">{formatDate(order.createdAt)}</p>
                                                </div>
                                                <div className="order-status">
                                                    <span 
                                                        className="status-badge"
                                                        style={{ backgroundColor: getOrderStatusColor(order.status) }}
                                                    >
                                                        {order.status}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="order-details">
                                                <p className="order-total">Total: ${order.totalAmount || '299.99'}</p>
                                                <p className="order-items">{order.items?.length || 1} item(s)</p>
                                            </div>
                                            <div className="order-actions">
                                                <Link to={`/orders/${order._id || index}`} className="btn-secondary">View Details</Link>
                                                <Link to={`/orders/tracking/${order._id || index}`} className="btn-primary">Track Package</Link>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="empty-state">
                                        <div className="empty-icon">📦</div>
                                        <h3>No orders yet</h3>
                                        <p>Start shopping to see your orders here</p>
                                        <Link to="/products" className="btn-primary">Start Shopping</Link>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {activeTab === 'wishlist' && (
                        <div className="wishlist-section">
                            <div className="section-header">
                                <h2>Your Wishlist</h2>
                                <Link to="/wishlist" className="view-all-btn">View All Items</Link>
                            </div>
                            <div className="wishlist-grid">
                                {wishlistItems && wishlistItems.length > 0 ? (
                                    (wishlistItems || []).slice(0, 6).map((item, index) => (
                                        <div key={item._id || index} className="wishlist-item">
                                            <div className="item-image">
                                                <span className="item-emoji">💎</span>
                                            </div>
                                            <div className="item-info">
                                                <h4>{item.product?.name || 'Gold Necklace'}</h4>
                                                <p className="item-price">${item.product?.price || '299.99'}</p>
                                            </div>
                                            <div className="item-actions">
                                                <button 
                                                    className="btn-primary" 
                                                    onClick={() => addToCart(item.product)}
                                                    disabled={addingToCart[item.product?._id]}
                                                >
                                                    {addingToCart[item.product?._id] ? 'Adding...' : 'Add to Cart'}
                                                </button>
                                                <button 
                                                    className="btn-remove"
                                                    onClick={() => removeFromWishlist(item._id)}
                                                >
                                                    ❌
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="empty-state">
                                        <div className="empty-icon">❤️</div>
                                        <h3>Your wishlist is empty</h3>
                                        <p>Save items you love to your wishlist</p>
                                        <Link to="/products" className="btn-primary">Browse Jewelry</Link>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {activeTab === 'profile' && (
                        <div className="profile-section">
                            <h2>Profile Information</h2>
                            <div className="profile-form">
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>First Name</label>
                                        <input type="text" value={user?.firstName || ''} readOnly />
                                    </div>
                                    <div className="form-group">
                                        <label>Last Name</label>
                                        <input type="text" value={user?.lastName || ''} readOnly />
                                    </div>
                                </div>
                                <div className="form-group">
                                    <label>Email</label>
                                    <input type="email" value={user?.email || ''} readOnly />
                                </div>
                                <div className="form-group">
                                    <label>Phone</label>
                                    <input type="tel" value={user?.phone || ''} readOnly />
                                </div>
                                <div className="form-actions">
                                    <Link to="/profile" className="btn-primary">Edit Profile</Link>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'settings' && (
                        <div className="settings-section">
                            <h2>Account Settings</h2>
                            <div className="settings-grid">
                                <div className="setting-card">
                                    <div className="setting-icon">🔔</div>
                                    <div className="setting-content">
                                        <h3>Notifications</h3>
                                        <p>Manage your notification preferences</p>
                                    </div>
                                    <Link to="/notifications" className="btn-secondary">Configure</Link>
                                </div>
                                <div className="setting-card">
                                    <div className="setting-icon">🔒</div>
                                    <div className="setting-content">
                                        <h3>Privacy & Security</h3>
                                        <p>Update password and privacy settings</p>
                                    </div>
                                    <Link to="/profile" className="btn-secondary">Manage</Link>
                                </div>
                                <div className="setting-card">
                                    <div className="setting-icon">💳</div>
                                    <div className="setting-content">
                                        <h3>Payment Methods</h3>
                                        <p>Manage your saved payment methods</p>
                                    </div>
                                    <Link to="/payment" className="btn-secondary">View</Link>
                                </div>
                                <div className="setting-card">
                                    <div className="setting-icon">📍</div>
                                    <div className="setting-content">
                                        <h3>Addresses</h3>
                                        <p>Manage your shipping addresses</p>
                                    </div>
                                    <Link to="/profile" className="btn-secondary">Manage</Link>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
