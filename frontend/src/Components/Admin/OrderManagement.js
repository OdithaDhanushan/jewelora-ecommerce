import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import AdminNav from './AdminNav';
import './AdminComponents.css';

const OrderManagement = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [showModal, setShowModal] = useState(false);

    const fetchOrders = React.useCallback(async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get('http://localhost:3000/api/admin/orders', {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (response.data.success) {
                setOrders(response.data.data.orders);
            }
        } catch (error) {
            console.error('Error fetching orders:', error);
            toast.error('Failed to load orders');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchOrders();
    }, [fetchOrders]);

    const handleUpdateOrderStatus = async (orderId, newStatus) => {
        try {
            const token = localStorage.getItem('token');
            await axios.patch(`http://localhost:3000/api/admin/orders/${orderId}/status`, {
                status: newStatus
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            toast.success(`Order status updated to ${newStatus}`);
            fetchOrders();
        } catch (error) {
            console.error('Error updating order status:', error);
            toast.error('Failed to update order status');
        }
    };

    const filteredOrders = orders.filter(order => {
        const matchesSearch = 
            order.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
            order.user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            order.shippingAddress.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            order.shippingAddress.lastName.toLowerCase().includes(searchTerm.toLowerCase());
        
        const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
        
        return matchesSearch && matchesStatus;
    });

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString();
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'pending': return 'warning';
            case 'processing': return 'info';
            case 'shipped': return 'primary';
            case 'delivered': return 'success';
            case 'cancelled': return 'danger';
            default: return 'secondary';
        }
    };

    if (loading) {
        return (
            <div className="admin-container">
                <div className="loading">Loading orders...</div>
            </div>
        );
    }

    return (
        <div className="admin-layout">
            <AdminNav />
            <div className="admin-container">
            <div className="admin-header">
                <h1>Order Management</h1>
                <p>Manage and track all customer orders</p>
            </div>

            <div className="admin-toolbar">
                <div className="search-box">
                    <input
                        type="text"
                        placeholder="Search orders..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="filter-group">
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        <option value="all">All Status</option>
                        <option value="pending">Pending</option>
                        <option value="processing">Processing</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                    </select>
                </div>
                <div className="stats-info">
                    Total Orders: {orders.length}
                </div>
            </div>

            <div className="admin-table-container">
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>Order #</th>
                            <th>Customer</th>
                            <th>Items</th>
                            <th>Total</th>
                            <th>Status</th>
                            <th>Date</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredOrders.map(order => (
                            <tr key={order._id}>
                                <td>
                                    <div className="order-number">
                                        #{order.orderNumber}
                                    </div>
                                </td>
                                <td>
                                    <div className="customer-info">
                                        <div className="customer-name">
                                            {order.shippingAddress.firstName} {order.shippingAddress.lastName}
                                        </div>
                                        <div className="customer-email">
                                            {order.user.email}
                                        </div>
                                    </div>
                                </td>
                                <td>
                                    <div className="order-items">
                                        {order.items.length} item{order.items.length !== 1 ? 's' : ''}
                                    </div>
                                </td>
                                <td>
                                    <div className="order-total">
                                        {formatCurrency(order.totalAmount)}
                                    </div>
                                </td>
                                <td>
                                    <span className={`status-badge ${getStatusColor(order.status)}`}>
                                        {order.status}
                                    </span>
                                </td>
                                <td>{formatDate(order.createdAt)}</td>
                                <td>
                                    <div className="action-buttons">
                                        <button
                                            className="btn btn-secondary"
                                            onClick={() => {
                                                setSelectedOrder(order);
                                                setShowModal(true);
                                            }}
                                        >
                                            View
                                        </button>
                                        <select
                                            className="status-select"
                                            value={order.status}
                                            onChange={(e) => handleUpdateOrderStatus(order._id, e.target.value)}
                                        >
                                            <option value="pending">Pending</option>
                                            <option value="processing">Processing</option>
                                            <option value="shipped">Shipped</option>
                                            <option value="delivered">Delivered</option>
                                            <option value="cancelled">Cancelled</option>
                                        </select>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {filteredOrders.length === 0 && (
                <div className="no-data">
                    <p>No orders found matching your search criteria.</p>
                </div>
            )}

            {/* Order Detail Modal */}
            {showModal && selectedOrder && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-content large" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Order Details - #{selectedOrder.orderNumber}</h3>
                            <button
                                className="modal-close"
                                onClick={() => setShowModal(false)}
                            >
                                ×
                            </button>
                        </div>
                        <div className="modal-body">
                            <div className="order-details">
                                <div className="order-section">
                                    <h4>Customer Information</h4>
                                    <div className="detail-rows">
                                        <div className="detail-row">
                                            <label>Name:</label>
                                            <span>{selectedOrder.shippingAddress.firstName} {selectedOrder.shippingAddress.lastName}</span>
                                        </div>
                                        <div className="detail-row">
                                            <label>Email:</label>
                                            <span>{selectedOrder.user.email}</span>
                                        </div>
                                        <div className="detail-row">
                                            <label>Phone:</label>
                                            <span>{selectedOrder.shippingAddress.phone}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="order-section">
                                    <h4>Shipping Address</h4>
                                    <div className="address-block">
                                        <div>{selectedOrder.shippingAddress.street}</div>
                                        <div>{selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.state} {selectedOrder.shippingAddress.zipCode}</div>
                                        <div>{selectedOrder.shippingAddress.country}</div>
                                    </div>
                                </div>

                                <div className="order-section">
                                    <h4>Order Items</h4>
                                    <div className="order-items-list">
                                        {selectedOrder.items.map((item, index) => (
                                            <div key={index} className="order-item">
                                                <div className="item-image">
                                                    {item.product.images && item.product.images.length > 0 ? (
                                                        <img src={item.product.images[0]} alt={item.product.name} />
                                                    ) : (
                                                        <div className="no-image">📷</div>
                                                    )}
                                                </div>
                                                <div className="item-details">
                                                    <div className="item-name">{item.product.name}</div>
                                                    <div className="item-price">{formatCurrency(item.product.price)}</div>
                                                    <div className="item-quantity">Qty: {item.quantity}</div>
                                                </div>
                                                <div className="item-total">
                                                    {formatCurrency(item.product.price * item.quantity)}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="order-section">
                                    <h4>Order Summary</h4>
                                    <div className="order-summary">
                                        <div className="summary-row">
                                            <span>Subtotal:</span>
                                            <span>{formatCurrency(selectedOrder.subtotal)}</span>
                                        </div>
                                        <div className="summary-row">
                                            <span>Shipping:</span>
                                            <span>{formatCurrency(selectedOrder.shippingCost)}</span>
                                        </div>
                                        <div className="summary-row">
                                            <span>Tax:</span>
                                            <span>{formatCurrency(selectedOrder.tax)}</span>
                                        </div>
                                        <div className="summary-row total">
                                            <span>Total:</span>
                                            <span>{formatCurrency(selectedOrder.totalAmount)}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
            </div>
        </div>
    );
};

export default OrderManagement;