import React, { useState, useEffect } from 'react';
import axios from 'axios';
import AdminNav from './AdminNav';
import './AdminComponents.css';

const Analytics = () => {
    const [analytics, setAnalytics] = useState({
        salesData: [],
        userGrowth: [],
        topProducts: [],
        revenueStats: {
            daily: 0,
            weekly: 0,
            monthly: 0,
            yearly: 0
        },
        orderStats: {
            total: 0,
            pending: 0,
            completed: 0,
            cancelled: 0
        }
    });
    const [loading, setLoading] = useState(true);
    const [timeRange, setTimeRange] = useState('30days');

    const fetchAnalytics = React.useCallback(async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`http://localhost:3000/api/admin/analytics?range=${timeRange}`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (response.data.success) {
                setAnalytics(response.data.data);
            } else {
                // Mock data for demonstration
                setAnalytics({
                    salesData: [
                        { date: '2024-01-01', sales: 1200 },
                        { date: '2024-01-02', sales: 1900 },
                        { date: '2024-01-03', sales: 3000 },
                        { date: '2024-01-04', sales: 5000 },
                        { date: '2024-01-05', sales: 4500 },
                        { date: '2024-01-06', sales: 3200 },
                        { date: '2024-01-07', sales: 2800 }
                    ],
                    userGrowth: [
                        { month: 'Jan', users: 150 },
                        { month: 'Feb', users: 180 },
                        { month: 'Mar', users: 220 },
                        { month: 'Apr', users: 280 },
                        { month: 'May', users: 320 },
                        { month: 'Jun', users: 380 }
                    ],
                    topProducts: [
                        { name: 'Diamond Ring', sales: 45, revenue: 45000 },
                        { name: 'Gold Necklace', sales: 38, revenue: 38000 },
                        { name: 'Silver Bracelet', sales: 32, revenue: 32000 },
                        { name: 'Pearl Earrings', sales: 28, revenue: 28000 },
                        { name: 'Ruby Pendant', sales: 25, revenue: 25000 }
                    ],
                    revenueStats: {
                        daily: 2850,
                        weekly: 19950,
                        monthly: 85500,
                        yearly: 1026000
                    },
                    orderStats: {
                        total: 1250,
                        pending: 45,
                        completed: 1180,
                        cancelled: 25
                    }
                });
            }
        } catch (error) {
            console.error('Error fetching analytics:', error);
            // Use mock data on error
            setAnalytics({
                salesData: [
                    { date: '2024-01-01', sales: 1200 },
                    { date: '2024-01-02', sales: 1900 },
                    { date: '2024-01-03', sales: 3000 },
                    { date: '2024-01-04', sales: 5000 },
                    { date: '2024-01-05', sales: 4500 },
                    { date: '2024-01-06', sales: 3200 },
                    { date: '2024-01-07', sales: 2800 }
                ],
                userGrowth: [
                    { month: 'Jan', users: 150 },
                    { month: 'Feb', users: 180 },
                    { month: 'Mar', users: 220 },
                    { month: 'Apr', users: 280 },
                    { month: 'May', users: 320 },
                    { month: 'Jun', users: 380 }
                ],
                topProducts: [
                    { name: 'Diamond Ring', sales: 45, revenue: 45000 },
                    { name: 'Gold Necklace', sales: 38, revenue: 38000 },
                    { name: 'Silver Bracelet', sales: 32, revenue: 32000 },
                    { name: 'Pearl Earrings', sales: 28, revenue: 28000 },
                    { name: 'Ruby Pendant', sales: 25, revenue: 25000 }
                ],
                revenueStats: {
                    daily: 2850,
                    weekly: 19950,
                    monthly: 85500,
                    yearly: 1026000
                },
                orderStats: {
                    total: 1250,
                    pending: 45,
                    completed: 1180,
                    cancelled: 25
                }
            });
        } finally {
            setLoading(false);
        }
    }, [timeRange]);

    useEffect(() => {
        fetchAnalytics();
    }, [timeRange, fetchAnalytics]);

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    };

    const formatNumber = (number) => {
        return new Intl.NumberFormat('en-US').format(number);
    };

    if (loading) {
        return (
            <div className="admin-container">
                <div className="loading">Loading analytics...</div>
            </div>
        );
    }

    return (
        <div className="admin-layout">
            <AdminNav />
            <div className="admin-container">
            <div className="admin-header">
                <h1>Analytics Dashboard</h1>
                <p>Track your store's performance and insights</p>
            </div>

            <div className="analytics-toolbar">
                <div className="time-range-selector">
                    <label>Time Range:</label>
                    <select value={timeRange} onChange={(e) => setTimeRange(e.target.value)}>
                        <option value="7days">Last 7 Days</option>
                        <option value="30days">Last 30 Days</option>
                        <option value="90days">Last 90 Days</option>
                        <option value="1year">Last Year</option>
                    </select>
                </div>
            </div>

            {/* Revenue Stats */}
            <div className="analytics-grid">
                <div className="analytics-card">
                    <h3>Revenue Statistics</h3>
                    <div className="revenue-stats">
                        <div className="revenue-item">
                            <span className="revenue-label">Daily</span>
                            <span className="revenue-value">{formatCurrency(analytics.revenueStats.daily)}</span>
                        </div>
                        <div className="revenue-item">
                            <span className="revenue-label">Weekly</span>
                            <span className="revenue-value">{formatCurrency(analytics.revenueStats.weekly)}</span>
                        </div>
                        <div className="revenue-item">
                            <span className="revenue-label">Monthly</span>
                            <span className="revenue-value">{formatCurrency(analytics.revenueStats.monthly)}</span>
                        </div>
                        <div className="revenue-item">
                            <span className="revenue-label">Yearly</span>
                            <span className="revenue-value">{formatCurrency(analytics.revenueStats.yearly)}</span>
                        </div>
                    </div>
                </div>

                <div className="analytics-card">
                    <h3>Order Statistics</h3>
                    <div className="order-stats">
                        <div className="stat-item">
                            <span className="stat-label">Total Orders</span>
                            <span className="stat-value">{formatNumber(analytics.orderStats.total)}</span>
                        </div>
                        <div className="stat-item">
                            <span className="stat-label">Pending</span>
                            <span className="stat-value warning">{formatNumber(analytics.orderStats.pending)}</span>
                        </div>
                        <div className="stat-item">
                            <span className="stat-label">Completed</span>
                            <span className="stat-value success">{formatNumber(analytics.orderStats.completed)}</span>
                        </div>
                        <div className="stat-item">
                            <span className="stat-label">Cancelled</span>
                            <span className="stat-value danger">{formatNumber(analytics.orderStats.cancelled)}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Charts Section */}
            <div className="charts-section">
                <div className="chart-card">
                    <h3>Sales Trend</h3>
                    <div className="chart-placeholder">
                        <div className="chart-mock">
                            <div className="chart-bars">
                                {analytics.salesData.map((data, index) => (
                                    <div key={index} className="chart-bar">
                                        <div 
                                            className="bar-fill" 
                                            style={{ height: `${(data.sales / 5000) * 100}%` }}
                                        ></div>
                                        <span className="bar-label">{data.date.split('-')[2]}</span>
                                    </div>
                                ))}
                            </div>
                            <div className="chart-legend">
                                Sales Amount ({formatCurrency(analytics.salesData.reduce((sum, data) => sum + data.sales, 0))})
                            </div>
                        </div>
                    </div>
                </div>

                <div className="chart-card">
                    <h3>User Growth</h3>
                    <div className="chart-placeholder">
                        <div className="chart-mock">
                            <div className="chart-bars">
                                {analytics.userGrowth.map((data, index) => (
                                    <div key={index} className="chart-bar">
                                        <div 
                                            className="bar-fill user-growth" 
                                            style={{ height: `${(data.users / 400) * 100}%` }}
                                        ></div>
                                        <span className="bar-label">{data.month}</span>
                                    </div>
                                ))}
                            </div>
                            <div className="chart-legend">
                                New Users ({formatNumber(analytics.userGrowth.reduce((sum, data) => sum + data.users, 0))})
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Top Products */}
            <div className="analytics-card full-width">
                <h3>Top Performing Products</h3>
                <div className="top-products-table">
                    <table className="analytics-table">
                        <thead>
                            <tr>
                                <th>Rank</th>
                                <th>Product Name</th>
                                <th>Sales</th>
                                <th>Revenue</th>
                                <th>Performance</th>
                            </tr>
                        </thead>
                        <tbody>
                            {analytics.topProducts.map((product, index) => (
                                <tr key={index}>
                                    <td>
                                        <span className="rank-badge">{index + 1}</span>
                                    </td>
                                    <td>{product.name}</td>
                                    <td>{formatNumber(product.sales)}</td>
                                    <td>{formatCurrency(product.revenue)}</td>
                                    <td>
                                        <div className="performance-bar">
                                            <div 
                                                className="performance-fill" 
                                                style={{ width: `${(product.revenue / 45000) * 100}%` }}
                                            ></div>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Quick Insights */}
            <div className="insights-section">
                <h3>Key Insights</h3>
                <div className="insights-grid">
                    <div className="insight-card">
                        <div className="insight-icon">📈</div>
                        <div className="insight-content">
                            <h4>Sales Growth</h4>
                            <p>Sales have increased by 15% compared to last month</p>
                        </div>
                    </div>
                    <div className="insight-card">
                        <div className="insight-icon">👥</div>
                        <div className="insight-content">
                            <h4>Customer Acquisition</h4>
                            <p>New customer registrations are up by 22% this week</p>
                        </div>
                    </div>
                    <div className="insight-card">
                        <div className="insight-icon">🛍️</div>
                        <div className="insight-content">
                            <h4>Product Performance</h4>
                            <p>Diamond rings are your best-selling category</p>
                        </div>
                    </div>
                    <div className="insight-card">
                        <div className="insight-icon">💰</div>
                        <div className="insight-content">
                            <h4>Revenue Target</h4>
                            <p>You're 85% towards your monthly revenue goal</p>
                        </div>
                    </div>
                </div>
            </div>
            </div>
        </div>
    );
};

export default Analytics;