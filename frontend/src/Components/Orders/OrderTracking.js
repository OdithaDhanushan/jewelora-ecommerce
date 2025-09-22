import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import './OrderTracking.css';

const OrderTracking = () => {
    const { orderId } = useParams();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const statusInfo = {
        pending: {
            title: 'Order Pending',
            description: 'Your order is being reviewed and will be processed soon.',
            icon: '⏳',
            color: '#ffc107'
        },
        processing: {
            title: 'Processing',
            description: 'Your order is being prepared and will be shipped soon.',
            icon: '⚙️',
            color: '#17a2b8'
        },
        shipped: {
            title: 'Shipped',
            description: 'Your order has been shipped and is on its way to you.',
            icon: '📦',
            color: '#007bff'
        },
        out_for_delivery: {
            title: 'Out for Delivery',
            description: 'Your order is out for delivery and should arrive today.',
            icon: '🚚',
            color: '#fd7e14'
        },
        delivered: {
            title: 'Delivered',
            description: 'Your order has been successfully delivered!',
            icon: '✅',
            color: '#28a745'
        },
        returned: {
            title: 'Returned',
            description: 'Your order has been returned and is being processed.',
            icon: '↩️',
            color: '#6f42c1'
        },
        cancelled: {
            title: 'Cancelled',
            description: 'Your order has been cancelled.',
            icon: '❌',
            color: '#dc3545'
        }
    };

    const fetchOrderTracking = useCallback(async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('token');
            const response = await axios.get(`http://localhost:3000/api/orders/${orderId}/tracking`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (response.data.success) {
                setOrder(response.data.data.order);
            } else {
                setError('Failed to load order tracking information');
            }
        } catch (error) {
            console.error('Error fetching order tracking:', error);
            if (error.response?.status === 404) {
                setError('Order not found');
            } else {
                setError('Failed to load order tracking information');
            }
        } finally {
            setLoading(false);
        }
    }, [orderId]);

    useEffect(() => {
        fetchOrderTracking();
    }, [fetchOrderTracking]);

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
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

    const getStatusProgress = (status) => {
        const statusOrder = ['pending', 'processing', 'shipped', 'out_for_delivery', 'delivered'];
        const currentIndex = statusOrder.indexOf(status);
        return currentIndex >= 0 ? ((currentIndex + 1) / statusOrder.length) * 100 : 0;
    };

    if (loading) {
        return (
            <div className="order-tracking-container">
                <div className="loading">Loading order tracking...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="order-tracking-container">
                <div className="error-message">
                    <h2>Error</h2>
                    <p>{error}</p>
                    <button onClick={() => window.history.back()} className="btn-back">
                        Go Back
                    </button>
                </div>
            </div>
        );
    }

    if (!order) {
        return (
            <div className="order-tracking-container">
                <div className="error-message">
                    <h2>Order Not Found</h2>
                    <p>The order you're looking for doesn't exist.</p>
                    <button onClick={() => window.history.back()} className="btn-back">
                        Go Back
                    </button>
                </div>
            </div>
        );
    }

    const currentStatus = statusInfo[order.status] || statusInfo.pending;
    const progress = getStatusProgress(order.status);

    return (
        <div className="order-tracking-container">
            <div className="tracking-header">
                <h1>Order Tracking</h1>
                <div className="order-number">Order #{order.orderNumber}</div>
            </div>

            {/* Current Status Card */}
            <div className="status-card">
                <div className="status-icon" style={{ backgroundColor: currentStatus.color }}>
                    {currentStatus.icon}
                </div>
                <div className="status-content">
                    <h2 style={{ color: currentStatus.color }}>{currentStatus.title}</h2>
                    <p>{currentStatus.description}</p>
                    {order.trackingInfo?.estimatedDelivery && (
                        <p className="estimated-delivery">
                            <strong>Estimated Delivery:</strong> {formatDate(order.trackingInfo.estimatedDelivery)}
                        </p>
                    )}
                </div>
            </div>

            {/* Progress Bar */}
            <div className="progress-section">
                <h3>Order Progress</h3>
                <div className="progress-bar">
                    <div 
                        className="progress-fill" 
                        style={{ width: `${progress}%` }}
                    ></div>
                </div>
                <div className="progress-labels">
                    <span className={order.status === 'pending' ? 'active' : ''}>Pending</span>
                    <span className={order.status === 'processing' ? 'active' : ''}>Processing</span>
                    <span className={order.status === 'shipped' ? 'active' : ''}>Shipped</span>
                    <span className={order.status === 'out_for_delivery' ? 'active' : ''}>Out for Delivery</span>
                    <span className={order.status === 'delivered' ? 'active' : ''}>Delivered</span>
                </div>
            </div>

            {/* Tracking Information */}
            {order.trackingInfo?.trackingNumber && (
                <div className="tracking-info-card">
                    <h3>Tracking Information</h3>
                    <div className="tracking-details">
                        <div className="tracking-item">
                            <strong>Tracking Number:</strong>
                            <span className="tracking-number">{order.trackingInfo.trackingNumber}</span>
                        </div>
                        {order.trackingInfo.carrier && (
                            <div className="tracking-item">
                                <strong>Carrier:</strong>
                                <span>{order.trackingInfo.carrier.toUpperCase()}</span>
                            </div>
                        )}
                        {order.trackingInfo.currentLocation?.address && (
                            <div className="tracking-item">
                                <strong>Current Location:</strong>
                                <span>{order.trackingInfo.currentLocation.address}</span>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Order Details */}
            <div className="order-details-card">
                <h3>Order Details</h3>
                <div className="order-details-grid">
                    <div className="detail-item">
                        <strong>Order Date:</strong>
                        <span>{formatDate(order.createdAt)}</span>
                    </div>
                    <div className="detail-item">
                        <strong>Total Amount:</strong>
                        <span>{formatCurrency(order.total)}</span>
                    </div>
                    <div className="detail-item">
                        <strong>Payment Status:</strong>
                        <span className={`payment-status ${order.paymentStatus}`}>
                            {order.paymentStatus.toUpperCase()}
                        </span>
                    </div>
                </div>
            </div>

            {/* Order Items */}
            <div className="order-items-card">
                <h3>Order Items</h3>
                {order.items?.map((item, index) => (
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
                            {item.customization && (
                                <div className="customization">
                                    <strong>Customization:</strong>
                                    {item.customization.material && <span>Material: {item.customization.material}</span>}
                                    {item.customization.gemstone && <span>Gemstone: {item.customization.gemstone}</span>}
                                    {item.customization.size && <span>Size: {item.customization.size}</span>}
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {/* Status History */}
            {order.statusHistory && order.statusHistory.length > 0 && (
                <div className="status-history-card">
                    <h3>Status History</h3>
                    <div className="status-timeline">
                        {order.statusHistory.map((history, index) => (
                            <div key={index} className="timeline-item">
                                <div className="timeline-marker"></div>
                                <div className="timeline-content">
                                    <div className="timeline-status">
                                        {history.status.replace('_', ' ').toUpperCase()}
                                    </div>
                                    <div className="timeline-date">
                                        {formatDate(history.changedAt)}
                                    </div>
                                    {history.reason && (
                                        <div className="timeline-reason">
                                            {history.reason}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Delivery Information */}
            {order.shippingAddress && (
                <div className="delivery-info-card">
                    <h3>Delivery Address</h3>
                    <div className="delivery-address">
                        <p>{order.shippingAddress.street}</p>
                        <p>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}</p>
                        <p>{order.shippingAddress.country}</p>
                    </div>
                </div>
            )}

            {/* Action Buttons */}
            <div className="action-buttons">
                <button 
                    onClick={() => window.history.back()} 
                    className="btn-secondary"
                >
                    Back to Orders
                </button>
                {order.status === 'pending' && (
                    <button 
                        onClick={() => {
                            if (window.confirm('Are you sure you want to cancel this order?')) {
                                // TODO: Implement cancel order functionality
                                toast.success('Cancel order request sent');
                            }
                        }}
                        className="btn-danger"
                    >
                        Cancel Order
                    </button>
                )}
            </div>
        </div>
    );
};

export default OrderTracking;
