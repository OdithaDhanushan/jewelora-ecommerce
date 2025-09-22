import React, { useState, useEffect } from 'react';
import './Notifications.css';

const Notifications = () => {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filter, setFilter] = useState('all'); // 'all', 'unread', 'production', 'custom'
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [unreadCount, setUnreadCount] = useState(0);

    useEffect(() => {
        fetchNotifications();
    }, [filter, page]);

    const fetchNotifications = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('token');
            
            if (!token) {
                setError('Please login to view notifications');
                return;
            }

            let url = `/api/notifications?page=${page}&limit=10`;
            if (filter === 'unread') url += '&unreadOnly=true';
            if (filter === 'production') url += '&type=production_update';
            if (filter === 'custom') url += '&type=custom_message';

            const response = await fetch(url, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                throw new Error('Failed to fetch notifications');
            }

            const result = await response.json();
            
            if (result.success) {
                setNotifications(result.data.notifications);
                setTotalPages(result.data.pagination.totalPages);
                setUnreadCount(result.data.pagination.unreadCount);
            } else {
                setError(result.message);
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const markAsRead = async (notificationIds) => {
        try {
            const token = localStorage.getItem('token');
            
            const response = await fetch('/api/notifications/mark-read', {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ notificationIds })
            });

            if (response.ok) {
                // Update local state
                setNotifications(prev => 
                    prev.map(notification => 
                        notificationIds.includes(notification._id)
                            ? { ...notification, isRead: true, readAt: new Date() }
                            : notification
                    )
                );
                setUnreadCount(prev => Math.max(0, prev - notificationIds.length));
            }
        } catch (error) {
            console.error('Error marking notifications as read:', error);
        }
    };

    const markAllAsRead = async () => {
        const unreadIds = notifications
            .filter(n => !n.isRead)
            .map(n => n._id);
        
        if (unreadIds.length > 0) {
            await markAsRead(unreadIds);
        }
    };

    const getNotificationIcon = (type, progress) => {
        switch (type) {
            case 'production_update':
                if (progress === 20) return '🎨';
                if (progress === 60) return '✨';
                if (progress === 100) return '🎉';
                return '🔧';
            case 'shipping_update':
                return '📦';
            case 'delivery_update':
                return '🚚';
            case 'custom_message':
                return '💬';
            default:
                return '📢';
        }
    };

    const getProgressColor = (progress) => {
        if (progress <= 20) return '#ffc107';
        if (progress <= 60) return '#17a2b8';
        if (progress <= 80) return '#28a745';
        return '#007bff';
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffTime = Math.abs(now - date);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays === 1) return 'Yesterday';
        if (diffDays < 7) return `${diffDays} days ago`;
        return date.toLocaleDateString();
    };

    const renderNotification = (notification) => (
        <div 
            key={notification._id} 
            className={`notification-item ${!notification.isRead ? 'unread' : ''}`}
            onClick={() => !notification.isRead && markAsRead([notification._id])}
        >
            <div className="notification-icon">
                {getNotificationIcon(notification.type, notification.productionStage?.progress)}
            </div>
            <div className="notification-content">
                <div className="notification-header">
                    <h3 className="notification-title">{notification.title}</h3>
                    <span className="notification-time">{formatDate(notification.createdAt)}</span>
                </div>
                <p className="notification-message">{notification.message}</p>
                
                {notification.productionStage && (
                    <div className="production-progress">
                        <div className="progress-bar">
                            <div 
                                className="progress-fill"
                                style={{ 
                                    width: `${notification.productionStage.progress}%`,
                                    backgroundColor: getProgressColor(notification.productionStage.progress)
                                }}
                            ></div>
                        </div>
                        <span className="progress-text">
                            {notification.productionStage.progress}% - {notification.productionStage.stage}
                        </span>
                    </div>
                )}

                {notification.media && notification.media.images && notification.media.images.length > 0 && (
                    <div className="notification-media">
                        {notification.media.images.slice(0, 3).map((image, index) => (
                            <img 
                                key={index} 
                                src={image} 
                                alt={`Production update ${index + 1}`}
                                className="media-image"
                            />
                        ))}
                    </div>
                )}

                {notification.order && (
                    <div className="notification-footer">
                        <span className="order-reference">Order #{notification.order.orderNumber}</span>
                        <span className="order-total">${notification.order.total}</span>
                    </div>
                )}
            </div>
            {!notification.isRead && <div className="unread-indicator"></div>}
        </div>
    );

    if (loading) {
        return (
            <div className="notifications-container">
                <div className="loading">
                    <div className="spinner"></div>
                    <p>Loading notifications...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="notifications-container">
                <div className="error">
                    <h3>Error Loading Notifications</h3>
                    <p>{error}</p>
                    <button onClick={() => fetchNotifications()}>Retry</button>
                </div>
            </div>
        );
    }

    return (
        <div className="notifications-container">
            <div className="notifications-header">
                <h1>Notifications</h1>
                <div className="header-actions">
                    {unreadCount > 0 && (
                        <button 
                            className="mark-all-read-btn"
                            onClick={markAllAsRead}
                        >
                            Mark All Read ({unreadCount})
                        </button>
                    )}
                </div>
            </div>

            <div className="notifications-filters">
                <button 
                    className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
                    onClick={() => setFilter('all')}
                >
                    All
                </button>
                <button 
                    className={`filter-btn ${filter === 'unread' ? 'active' : ''}`}
                    onClick={() => setFilter('unread')}
                >
                    Unread {unreadCount > 0 && `(${unreadCount})`}
                </button>
                <button 
                    className={`filter-btn ${filter === 'production' ? 'active' : ''}`}
                    onClick={() => setFilter('production')}
                >
                    Production Updates
                </button>
                <button 
                    className={`filter-btn ${filter === 'custom' ? 'active' : ''}`}
                    onClick={() => setFilter('custom')}
                >
                    Messages
                </button>
            </div>

            <div className="notifications-list">
                {notifications.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-icon">📭</div>
                        <h3>No notifications</h3>
                        <p>You're all caught up! Check back later for updates.</p>
                    </div>
                ) : (
                    <>
                        {notifications.map(renderNotification)}
                        
                        {totalPages > 1 && (
                            <div className="pagination">
                                <button 
                                    className="pagination-btn"
                                    disabled={page === 1}
                                    onClick={() => setPage(page - 1)}
                                >
                                    Previous
                                </button>
                                <span className="pagination-info">
                                    Page {page} of {totalPages}
                                </span>
                                <button 
                                    className="pagination-btn"
                                    disabled={page === totalPages}
                                    onClick={() => setPage(page + 1)}
                                >
                                    Next
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default Notifications;
