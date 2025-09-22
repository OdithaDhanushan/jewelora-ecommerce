import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import './OrderConfirmation.css';

const OrderConfirmation = () => {
    const { orderId } = useParams();
    const navigate = useNavigate();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchOrderDetails = React.useCallback(async () => {
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                navigate('/login');
                return;
            }

            const response = await axios.get(
                `http://localhost:3000/api/orders/${orderId}`,
                {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                }
            );

            if (response.data.success) {
                setOrder(response.data.data.order);
            } else {
                setError('Order not found');
            }
        } catch (error) {
            console.error('Error fetching order details:', error);
            setError('Failed to load order details');
        } finally {
            setLoading(false);
        }
    }, [orderId, navigate]);

    useEffect(() => {
        if (orderId) {
            fetchOrderDetails();
        }
    }, [orderId, fetchOrderDetails]);

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getOrderStatusColor = (status) => {
        switch (status) {
            case 'confirmed': return '#10b981';
            case 'processing': return '#f59e0b';
            case 'shipped': return '#3b82f6';
            case 'delivered': return '#059669';
            case 'cancelled': return '#ef4444';
            default: return '#6b7280';
        }
    };

    if (loading) {
        return (
            <div className="order-confirmation-container">
                <div className="loading">
                    <div className="loading-spinner"></div>
                    <p>Loading order confirmation...</p>
                </div>
            </div>
        );
    }

    if (error || !order) {
        return (
            <div className="order-confirmation-container">
                <div className="error-state">
                    <div className="error-icon">❌</div>
                    <h2>Order Not Found</h2>
                    <p>{error || 'The order you\'re looking for could not be found.'}</p>
                    <Link to="/orders" className="btn-primary">View All Orders</Link>
                </div>
            </div>
        );
    }

    return (
        <div className="order-confirmation-container">
            <div className="confirmation-header">
                <div className="success-icon">✅</div>
                <h1>Order Confirmed!</h1>
                <p>Thank you for your purchase. Your order has been successfully placed.</p>
            </div>

            <div className="confirmation-content">
                <div className="order-summary-card">
                    <h2>Order Summary</h2>
                    <div className="order-details">
                        <div className="detail-row">
                            <span className="label">Order Number:</span>
                            <span className="value">{order.orderNumber}</span>
                        </div>
                        <div className="detail-row">
                            <span className="label">Order Date:</span>
                            <span className="value">{formatDate(order.createdAt)}</span>
                        </div>
                        <div className="detail-row">
                            <span className="label">Status:</span>
                            <span 
                                className="value status-badge"
                                style={{ backgroundColor: getOrderStatusColor(order.status) }}
                            >
                                {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                            </span>
                        </div>
                        <div className="detail-row">
                            <span className="label">Payment Status:</span>
                            <span className="value payment-status">
                                {order.paymentStatus === 'paid' ? '✅ Paid' : '⏳ Pending'}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="order-items-card">
                    <h2>Items Ordered</h2>
                    <div className="items-list">
                        {order.items.map((item, index) => (
                            <div key={index} className="order-item">
                                <div className="item-image">
                                    <img 
                                        src={item.product?.images?.[0] || '/placeholder-image.jpg'} 
                                        alt={item.product?.name || 'Product'}
                                        onError={(e) => {
                                            e.target.src = '/placeholder-image.jpg';
                                        }}
                                    />
                                </div>
                                <div className="item-details">
                                    <h3>{item.product?.name || 'Product Name'}</h3>
                                    <p className="item-price">${item.price?.toFixed(2)}</p>
                                    <p className="item-quantity">Quantity: {item.quantity}</p>
                                    {item.customization && Object.keys(item.customization).length > 0 && (
                                        <div className="customization">
                                            <strong>Customization:</strong>
                                            {item.customization.material && <span> {item.customization.material}</span>}
                                            {item.customization.gemstone && <span> • {item.customization.gemstone}</span>}
                                            {item.customization.size && <span> • Size: {item.customization.size}</span>}
                                            {item.customization.engraving && <span> • Engraving: "{item.customization.engraving}"</span>}
                                        </div>
                                    )}
                                </div>
                                <div className="item-total">
                                    ${(item.price * item.quantity).toFixed(2)}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="order-totals-card">
                    <h2>Order Total</h2>
                    <div className="totals-breakdown">
                        <div className="total-row">
                            <span>Subtotal:</span>
                            <span>${order.subtotal?.toFixed(2)}</span>
                        </div>
                        <div className="total-row">
                            <span>Tax:</span>
                            <span>${order.tax?.toFixed(2)}</span>
                        </div>
                        <div className="total-row">
                            <span>Shipping:</span>
                            <span>${order.shipping?.toFixed(2)}</span>
                        </div>
                        {order.discount > 0 && (
                            <div className="total-row discount">
                                <span>Discount:</span>
                                <span>-${order.discount?.toFixed(2)}</span>
                            </div>
                        )}
                        <div className="total-row final-total">
                            <span><strong>Total:</strong></span>
                            <span><strong>${(order.totalAmount || order.total)?.toFixed(2)}</strong></span>
                        </div>
                    </div>
                </div>

                <div className="shipping-info-card">
                    <h2>Shipping Information</h2>
                    {order.shippingAddress && (
                        <div className="shipping-details">
                            <p><strong>Address:</strong> {order.shippingAddress.street}</p>
                            <p><strong>City:</strong> {order.shippingAddress.city}</p>
                            <p><strong>State:</strong> {order.shippingAddress.state}</p>
                            <p><strong>ZIP Code:</strong> {order.shippingAddress.zipCode}</p>
                            <p><strong>Country:</strong> {order.shippingAddress.country}</p>
                        </div>
                    )}
                </div>

                <div className="next-steps-card">
                    <h2>What's Next?</h2>
                    <div className="steps-list">
                        <div className="step">
                            <div className="step-icon">📧</div>
                            <div className="step-content">
                                <h3>Confirmation Email</h3>
                                <p>You'll receive an order confirmation email shortly with all the details.</p>
                            </div>
                        </div>
                        <div className="step">
                            <div className="step-icon">📦</div>
                            <div className="step-content">
                                <h3>Processing</h3>
                                <p>We'll start processing your order within 1-2 business days.</p>
                            </div>
                        </div>
                        <div className="step">
                            <div className="step-icon">🚚</div>
                            <div className="step-content">
                                <h3>Shipping</h3>
                                <p>You'll receive tracking information once your order ships.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="confirmation-actions">
                <Link to="/orders" className="btn-primary">
                    View All Orders
                </Link>
                <Link to="/products" className="btn-secondary">
                    Continue Shopping
                </Link>
                <button 
                    onClick={() => window.print()} 
                    className="btn-secondary"
                >
                    Print Confirmation
                </button>
            </div>
        </div>
    );
};

export default OrderConfirmation;
