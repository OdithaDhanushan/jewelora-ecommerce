import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import './NotificationCenter.css';

const NotificationCenter = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalNotifications: 0,
    unreadCount: 0
  });

  useEffect(() => {
    fetchNotifications();
  }, [filter, pagination.currentPage]); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const params = new URLSearchParams({
        page: pagination.currentPage.toString(),
        limit: '20'
      });

      if (filter === 'unread') {
        params.append('unreadOnly', 'true');
      } else if (filter !== 'all') {
        params.append('category', filter);
      }

      const response = await axios.get(`http://localhost:3000/api/notifications?${params}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        setNotifications(response.data.notifications);
        setPagination(prev => ({
          ...prev,
          ...response.data.pagination
        }));
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
      toast.error('Failed to fetch notifications');
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (notificationId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.put(
        `http://localhost:3000/api/notifications/${notificationId}/read`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        setNotifications(prev => 
          prev.map(notif => 
            notif._id === notificationId 
              ? { ...notif, isRead: true, readAt: new Date() }
              : notif
          )
        );
        setPagination(prev => ({
          ...prev,
          unreadCount: Math.max(0, prev.unreadCount - 1)
        }));
      }
    } catch (error) {
      console.error('Error marking notification as read:', error);
      toast.error('Failed to mark notification as read');
    }
  };

  const markAllAsRead = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.put(
        'http://localhost:3000/api/notifications/mark-all-read',
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        setNotifications(prev => 
          prev.map(notif => ({ ...notif, isRead: true, readAt: new Date() }))
        );
        setPagination(prev => ({ ...prev, unreadCount: 0 }));
        toast.success('All notifications marked as read');
      }
    } catch (error) {
      console.error('Error marking all as read:', error);
      toast.error('Failed to mark all notifications as read');
    }
  };

  const deleteNotification = async (notificationId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.delete(
        `http://localhost:3000/api/notifications/${notificationId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        setNotifications(prev => prev.filter(notif => notif._id !== notificationId));
        setPagination(prev => ({
          ...prev,
          totalNotifications: prev.totalNotifications - 1
        }));
        toast.success('Notification deleted');
      }
    } catch (error) {
      console.error('Error deleting notification:', error);
      toast.error('Failed to delete notification');
    }
  };

  const clearAllNotifications = async () => {
    if (!window.confirm('Are you sure you want to clear all notifications?')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await axios.delete(
        'http://localhost:3000/api/notifications/clear-all',
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        setNotifications([]);
        setPagination(prev => ({
          ...prev,
          totalNotifications: 0,
          unreadCount: 0
        }));
        toast.success('All notifications cleared');
      }
    } catch (error) {
      console.error('Error clearing notifications:', error);
      toast.error('Failed to clear notifications');
    }
  };

  const getPriorityColor = (priority) => {
    const colors = {
      low: '#95a5a6',
      medium: '#3498db',
      high: '#f39c12',
      urgent: '#e74c3c'
    };
    return colors[priority] || colors.medium;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getCategoryIcon = (category) => {
    const icons = {
      order: '🛒',
      payment: '💳',
      feedback: '💬',
      offer: '💎',
      product: '📦',
      account: '👤',
      system: '🔧',
      marketing: '🎁'
    };
    return icons[category] || '🔔';
  };

  if (loading) {
    return (
      <div className="notification-center">
        <div className="loading">Loading notifications...</div>
      </div>
    );
  }

  return (
    <div className="notification-center">
      <div className="notification-header">
        <h1>Notification Center</h1>
        <p>Manage your notifications and stay updated</p>
      </div>

      <div className="notification-stats">
        <div className="stat-card">
          <h3>{pagination.totalNotifications}</h3>
          <p>Total Notifications</p>
        </div>
        <div className="stat-card unread">
          <h3>{pagination.unreadCount}</h3>
          <p>Unread</p>
        </div>
        <div className="stat-card read">
          <h3>{pagination.totalNotifications - pagination.unreadCount}</h3>
          <p>Read</p>
        </div>
      </div>

      <div className="notification-controls">
        <div className="filter-buttons">
          <button 
            className={filter === 'all' ? 'active' : ''}
            onClick={() => setFilter('all')}
          >
            All
          </button>
          <button 
            className={filter === 'unread' ? 'active' : ''}
            onClick={() => setFilter('unread')}
          >
            Unread
          </button>
          <button 
            className={filter === 'order' ? 'active' : ''}
            onClick={() => setFilter('order')}
          >
            Orders
          </button>
          <button 
            className={filter === 'feedback' ? 'active' : ''}
            onClick={() => setFilter('feedback')}
          >
            Feedback
          </button>
          <button 
            className={filter === 'offer' ? 'active' : ''}
            onClick={() => setFilter('offer')}
          >
            Offers
          </button>
        </div>

        <div className="action-buttons">
          {pagination.unreadCount > 0 && (
            <button className="mark-all-btn" onClick={markAllAsRead}>
              Mark All Read
            </button>
          )}
          <button className="clear-all-btn" onClick={clearAllNotifications}>
            Clear All
          </button>
        </div>
      </div>

      <div className="notification-list">
        {notifications.length === 0 ? (
          <div className="no-notifications">
            <div className="no-notifications-icon">🔔</div>
            <h3>No notifications found</h3>
            <p>You're all caught up! New notifications will appear here.</p>
          </div>
        ) : (
          notifications.map((notification) => (
            <div
              key={notification._id}
              className={`notification-item ${notification.isRead ? 'read' : 'unread'}`}
            >
              <div className="notification-content">
                <div className="notification-icon">
                  {notification.typeIcon}
                </div>
                <div className="notification-details">
                  <div className="notification-header-item">
                    <h3>{notification.title}</h3>
                    <div className="notification-meta">
                      <span 
                        className="priority-badge"
                        style={{ backgroundColor: getPriorityColor(notification.priority) }}
                      >
                        {notification.priority}
                      </span>
                      <span className="category-badge">
                        {getCategoryIcon(notification.category)} {notification.category}
                      </span>
                    </div>
                  </div>
                  <p className="notification-message">{notification.message}</p>
                  <div className="notification-footer-item">
                    <span className="notification-date">
                      {formatDate(notification.createdAt)}
                    </span>
                    {notification.isEmailSent && (
                      <span className="email-sent">📧 Email sent</span>
                    )}
                  </div>
                </div>
              </div>
              <div className="notification-actions">
                {!notification.isRead && (
                  <button
                    className="mark-read-btn"
                    onClick={() => markAsRead(notification._id)}
                  >
                    Mark Read
                  </button>
                )}
                <button
                  className="delete-btn"
                  onClick={() => deleteNotification(notification._id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {pagination.totalPages > 1 && (
        <div className="pagination">
          <button 
            onClick={() => setPagination(prev => ({ ...prev, currentPage: prev.currentPage - 1 }))}
            disabled={pagination.currentPage === 1}
            className="page-btn"
          >
            Previous
          </button>
          <span className="page-info">
            Page {pagination.currentPage} of {pagination.totalPages}
          </span>
          <button 
            onClick={() => setPagination(prev => ({ ...prev, currentPage: prev.currentPage + 1 }))}
            disabled={pagination.currentPage === pagination.totalPages}
            className="page-btn"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default NotificationCenter;
