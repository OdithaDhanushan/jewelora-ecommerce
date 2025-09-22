import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import AdminNav from './AdminNav';
import './AdminDashboard.css';

const AdminDashboard = () => {
    const [stats, setStats] = useState({
        totalUsers: 0,
        totalProducts: 0,
        totalOrders: 0,
        totalRevenue: 0,
        recentOrders: [],
        topProducts: []
    });
    const [loading, setLoading] = useState(true);

    const fetchDashboardData = React.useCallback(async () => {
        try {
            const token = localStorage.getItem('token');
            const config = {
                headers: { Authorization: `Bearer ${token}` }
            };

            // Fetch all dashboard data
            const [usersRes, productsRes, ordersRes] = await Promise.all([
                axios.get('http://localhost:3000/api/admin/users', config),
                axios.get('http://localhost:3000/api/admin/products', config),
                axios.get('http://localhost:3000/api/admin/orders', config)
            ]);

            // Calculate stats
            const totalUsers = usersRes.data.success ? usersRes.data.data.users.length : 0;
            const totalProducts = productsRes.data.success ? productsRes.data.data.products.length : 0;
            const orders = ordersRes.data.success ? ordersRes.data.data.orders : [];
            const totalOrders = orders.length;
            
            // Calculate total revenue
            const totalRevenue = orders.reduce((sum, order) => sum + order.totalAmount, 0);

            // Get recent orders (last 5)
            const recentOrders = orders
                .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                .slice(0, 5);

            // Get top products (mock data for now)
            const topProducts = [
                { name: 'Diamond Ring', sales: 45 },
                { name: 'Gold Necklace', sales: 38 },
                { name: 'Silver Bracelet', sales: 32 },
                { name: 'Pearl Earrings', sales: 28 },
                { name: 'Ruby Pendant', sales: 25 }
            ];

            setStats({
                totalUsers,
                totalProducts,
                totalOrders,
                totalRevenue,
                recentOrders,
                topProducts
            });
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
            toast.error('Failed to load dashboard data');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchDashboardData();
    }, [fetchDashboardData]);

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString();
    };

    if (loading) {
        return (
            <div className="admin-dashboard">
                <div className="loading">Loading dashboard...</div>
            </div>
        );
    }

    return (
        <div className="admin-layout">
            <AdminNav />
            <div className="admin-dashboard">
                <div className="admin-header">
                <h1>Admin Dashboard</h1>
                <p>Welcome back! Here's what's happening with your store today.</p>
            </div>

            {/* Stats Cards */}
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-icon users">👥</div>
                    <div className="stat-content">
                        <h3>{stats.totalUsers}</h3>
                        <p>Total Users</p>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon products">💍</div>
                    <div className="stat-content">
                        <h3>{stats.totalProducts}</h3>
                        <p>Total Products</p>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon orders">📦</div>
                    <div className="stat-content">
                        <h3>{stats.totalOrders}</h3>
                        <p>Total Orders</p>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon revenue">💰</div>
                    <div className="stat-content">
                        <h3>{formatCurrency(stats.totalRevenue)}</h3>
                        <p>Total Revenue</p>
                    </div>
                </div>
            </div>

            {/* Quick Actions */}
            <div className="quick-actions">
                <h2>Quick Actions</h2>
                <div className="action-buttons">
                    <Link to="/admin/products" className="action-btn">
                        <span className="action-icon">📝</span>
                        Manage Products
                    </Link>
                    <Link to="/admin/orders" className="action-btn">
                        <span className="action-icon">📋</span>
                        View Orders
                    </Link>
                    <Link to="/admin/users" className="action-btn">
                        <span className="action-icon">👤</span>
                        Manage Users
                    </Link>
                    <Link to="/admin/offers" className="action-btn">
                        <span className="action-icon">💎</span>
                        Custom Orders
                    </Link>
                    <Link to="/admin/feedback" className="action-btn">
                        <span className="action-icon">💬</span>
                        Feedback Management
                    </Link>
                    <Link to="/admin/analytics" className="action-btn">
                        <span className="action-icon">📊</span>
                        View Analytics
                    </Link>
                </div>
            </div>

            {/* Dashboard Content Grid */}
            <div className="dashboard-grid">
                {/* Recent Orders */}
                <div className="dashboard-card">
                    <div className="card-header">
                        <h3>Recent Orders</h3>
                        <Link to="/admin/orders">View All</Link>
                    </div>
                    <div className="card-content">
                        {stats.recentOrders.length > 0 ? (
                            <div className="orders-list">
                                {stats.recentOrders.map(order => (
                                    <div key={order._id} className="order-item">
                                        <div className="order-info">
                                            <span className="order-id">#{order.orderNumber}</span>
                                            <span className="order-date">{formatDate(order.createdAt)}</span>
                                        </div>
                                        <div className="order-amount">
                                            {formatCurrency(order.totalAmount)}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="no-data">No recent orders</p>
                        )}
                    </div>
                </div>

                {/* Top Products */}
                <div className="dashboard-card">
                    <div className="card-header">
                        <h3>Top Products</h3>
                    </div>
                    <div className="card-content">
                        <div className="products-list">
                            {stats.topProducts.map((product, index) => (
                                <div key={index} className="product-item">
                                    <span className="product-rank">#{index + 1}</span>
                                    <span className="product-name">{product.name}</span>
                                    <span className="product-sales">{product.sales} sales</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
            </div>
        </div>
    );
};

export default AdminDashboard;