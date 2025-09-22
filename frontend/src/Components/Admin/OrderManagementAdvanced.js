import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import './OrderManagementAdvanced.css';

const OrderManagementAdvanced = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [statusFilter, setStatusFilter] = useState('all');
    const [statistics, setStatistics] = useState({});
    const [showTrackingModal, setShowTrackingModal] = useState(false);
    const [trackingData, setTrackingData] = useState({});

    const statusOptions = [
        { value: 'all', label: 'All Orders' },
        { value: 'pending', label: 'Pending' },
        { value: 'processing', label: 'Processing' },
        { value: 'shipped', label: 'Shipped' },
        { value: 'out_for_delivery', label: 'Out for Delivery' },
        { value: 'delivered', label: 'Delivered' },
        { value: 'returned', label: 'Returned' },
        { value: 'cancelled', label: 'Cancelled' }
    ];

    const statusColors = {
        pending: '#ffc107',
        processing: '#17a2b8',
        shipped: '#007bff',
        out_for_delivery: '#fd7e14',
        delivered: '#28a745',
        returned: '#6f42c1',
        cancelled: '#dc3545'
    };

    useEffect(() => {
        fetchOrders();
        fetchStatistics();
    }, [statusFilter]);

    const fetchOrders = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('token');
            const params = statusFilter !== 'all' ? { status: statusFilter } : {};
            
            const response = await axios.get('http://localhost:3000/api/admin/orders', {
                headers: { Authorization: `Bearer ${token}` },
                params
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
    };

    const fetchStatistics = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get('http://localhost:3000/api/admin/orders/statistics', {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (response.data.success) {
                setStatistics(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching statistics:', error);
        }
    };

    const updateOrderStatus = async (orderId, newStatus, reason = '') => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.put(`http://localhost:3000/api/orders/${orderId}/status`, {
                status: newStatus,
                reason,
                notes: `Status updated by admin`
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (response.data.success) {
                toast.success('Order status updated successfully');
                fetchOrders();
                fetchStatistics();
            }
        } catch (error) {
            console.error('Error updating order status:', error);
            toast.error('Failed to update order status');
        }
    };

    const updateTrackingLocation = async (orderId, locationData) => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.put(`http://localhost:3000/api/orders/${orderId}/tracking`, locationData, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (response.data.success) {
                toast.success('Tracking location updated');
            }
        } catch (error) {
            console.error('Error updating tracking location:', error);
            toast.error('Failed to update tracking location');
        }
    };

    const generateInvoice = async (orderId) => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.post(`http://localhost:3000/api/orders/${orderId}/invoice`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (response.data.success) {
                toast.success('Invoice generated successfully');
                // TODO: Download or display invoice PDF
            }
        } catch (error) {
            console.error('Error generating invoice:', error);
            toast.error('Failed to generate invoice');
        }
    };

    const uploadProofOfDelivery = async (orderId, proofData) => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.post(`http://localhost:3000/api/orders/${orderId}/proof-of-delivery`, proofData, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (response.data.success) {
                toast.success('Proof of delivery uploaded successfully');
                fetchOrders();
            }
        } catch (error) {
            console.error('Error uploading proof of delivery:', error);
            toast.error('Failed to upload proof of delivery');
        }
    };

    const getNextStatus = (currentStatus) => {
        const statusFlow = {
            'pending': 'processing',
            'processing': 'shipped',
            'shipped': 'out_for_delivery',
            'out_for_delivery': 'delivered',
            'delivered': null,
            'returned': 'processing',
            'cancelled': null
        };
        return statusFlow[currentStatus];
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    };

    if (loading) {
        return (
            <div className="order-management-container">
                <div className="loading">Loading orders...</div>
            </div>
        );
    }

    return (
        <div className="order-management-container">
            <div className="order-header">
                <h1>Advanced Order Management</h1>
                <div className="header-actions">
                    <select 
                        value={statusFilter} 
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="status-filter"
                    >
                        {statusOptions.map(option => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                    <button onClick={fetchOrders} className="refresh-btn">
                        🔄 Refresh
                    </button>
                </div>
            </div>

            {/* Statistics Dashboard */}
            <div className="statistics-dashboard">
                <div className="stat-card">
                    <h3>Total Orders</h3>
                    <span className="stat-number">{statistics.totalOrders || 0}</span>
                </div>
                <div className="stat-card">
                    <h3>Total Revenue</h3>
                    <span className="stat-number">{formatCurrency(statistics.totalRevenue || 0)}</span>
                </div>
                {statistics.statusBreakdown?.map(stat => (
                    <div key={stat._id} className="stat-card">
                        <h3>{stat._id.replace('_', ' ').toUpperCase()}</h3>
                        <span className="stat-number">{stat.count}</span>
                    </div>
                ))}
            </div>

            {/* Orders Table */}
            <div className="orders-table-container">
                <table className="orders-table">
                    <thead>
                        <tr>
                            <th>Order #</th>
                            <th>Customer</th>
                            <th>Status</th>
                            <th>Total</th>
                            <th>Date</th>
                            <th>Tracking</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.map(order => (
                            <tr key={order._id}>
                                <td>
                                    <span className="order-number">{order.orderNumber}</span>
                                </td>
                                <td>
                                    <div className="customer-info">
                                        <div className="customer-name">
                                            {order.user?.firstName} {order.user?.lastName}
                                        </div>
                                        <div className="customer-email">{order.user?.email}</div>
                                    </div>
                                </td>
                                <td>
                                    <span 
                                        className="status-badge"
                                        style={{ backgroundColor: statusColors[order.status] }}
                                    >
                                        {order.status.replace('_', ' ').toUpperCase()}
                                    </span>
                                </td>
                                <td>{formatCurrency(order.total)}</td>
                                <td>{formatDate(order.createdAt)}</td>
                                <td>
                                    {order.trackingInfo?.trackingNumber ? (
                                        <span className="tracking-number">
                                            {order.trackingInfo.trackingNumber}
                                        </span>
                                    ) : (
                                        <span className="no-tracking">No tracking</span>
                                    )}
                                </td>
                                <td>
                                    <div className="action-buttons">
                                        <button 
                                            onClick={() => setSelectedOrder(order)}
                                            className="btn-view"
                                        >
                                            👁️ View
                                        </button>
                                        {getNextStatus(order.status) && (
                                            <button 
                                                onClick={() => updateOrderStatus(order._id, getNextStatus(order.status))}
                                                className="btn-update"
                                            >
                                                ⬆️ Update
                                            </button>
                                        )}
                                        <button 
                                            onClick={() => generateInvoice(order._id)}
                                            className="btn-invoice"
                                        >
                                            📄 Invoice
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Order Detail Modal */}
            {selectedOrder && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h2>Order Details - {selectedOrder.orderNumber}</h2>
                            <button 
                                onClick={() => setSelectedOrder(null)}
                                className="close-btn"
                            >
                                ✕
                            </button>
                        </div>
                        
                        <div className="modal-body">
                            <div className="order-details-grid">
                                <div className="order-info">
                                    <h3>Order Information</h3>
                                    <p><strong>Status:</strong> 
                                        <span 
                                            className="status-badge"
                                            style={{ backgroundColor: statusColors[selectedOrder.status] }}
                                        >
                                            {selectedOrder.status.replace('_', ' ').toUpperCase()}
                                        </span>
                                    </p>
                                    <p><strong>Total:</strong> {formatCurrency(selectedOrder.total)}</p>
                                    <p><strong>Date:</strong> {formatDate(selectedOrder.createdAt)}</p>
                                </div>

                                <div className="customer-info">
                                    <h3>Customer Information</h3>
                                    <p><strong>Name:</strong> {selectedOrder.user?.firstName} {selectedOrder.user?.lastName}</p>
                                    <p><strong>Email:</strong> {selectedOrder.user?.email}</p>
                                    <p><strong>Phone:</strong> {selectedOrder.user?.phone}</p>
                                </div>

                                <div className="shipping-info">
                                    <h3>Shipping Address</h3>
                                    <p>{selectedOrder.shippingAddress?.street}</p>
                                    <p>{selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.state} {selectedOrder.shippingAddress?.zipCode}</p>
                                    <p>{selectedOrder.shippingAddress?.country}</p>
                                </div>

                                <div className="tracking-info">
                                    <h3>Tracking Information</h3>
                                    {selectedOrder.trackingInfo?.trackingNumber ? (
                                        <div>
                                            <p><strong>Tracking Number:</strong> {selectedOrder.trackingInfo.trackingNumber}</p>
                                            <p><strong>Carrier:</strong> {selectedOrder.trackingInfo.carrier}</p>
                                            <p><strong>Estimated Delivery:</strong> {formatDate(selectedOrder.trackingInfo.estimatedDelivery)}</p>
                                        </div>
                                    ) : (
                                        <p>No tracking information available</p>
                                    )}
                                </div>
                            </div>

                            <div className="order-items">
                                <h3>Order Items</h3>
                                {selectedOrder.items?.map((item, index) => (
                                    <div key={index} className="order-item">
                                        <div className="item-image">
                                            <img 
                                                src={item.product?.images?.[0] || '/placeholder-jewelry.jpg'} 
                                                alt={item.product?.name}
                                            />
                                        </div>
                                        <div className="item-details">
                                            <h4>{item.product?.name}</h4>
                                            <p>Quantity: {item.quantity}</p>
                                            <p>Price: {formatCurrency(item.price)}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="status-history">
                                <h3>Status History</h3>
                                {selectedOrder.statusHistory?.map((history, index) => (
                                    <div key={index} className="history-item">
                                        <span className="history-status">{history.status}</span>
                                        <span className="history-date">{formatDate(history.changedAt)}</span>
                                        <span className="history-reason">{history.reason}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="modal-footer">
                            <button 
                                onClick={() => setSelectedOrder(null)}
                                className="btn-cancel"
                            >
                                Close
                            </button>
                            {getNextStatus(selectedOrder.status) && (
                                <button 
                                    onClick={() => {
                                        updateOrderStatus(selectedOrder._id, getNextStatus(selectedOrder.status));
                                        setSelectedOrder(null);
                                    }}
                                    className="btn-update"
                                >
                                    Update Status
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default OrderManagementAdvanced;
