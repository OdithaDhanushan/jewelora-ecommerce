import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import './FeedbackManagement.css';

const FeedbackManagement = () => {
  const [feedback, setFeedback] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({
    status: 'all',
    rating: 'all',
    feedbackType: 'all'
  });
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalFeedback: 0
  });
  const [selectedFeedback, setSelectedFeedback] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [adminResponse, setAdminResponse] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const fetchFeedback = async (page = 1) => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10',
        admin: 'true'
      });

      // Add filters
      if (filter.status !== 'all') params.append('status', filter.status);
      if (filter.rating !== 'all') params.append('rating', filter.rating);
      if (filter.feedbackType !== 'all') params.append('feedbackType', filter.feedbackType);

      const response = await axios.get(`http://localhost:3000/api/feedback?${params}`);
      
      if (response.data.success) {
        setFeedback(response.data.feedback);
        setPagination(response.data.pagination);
      } else {
        toast.error('Failed to fetch feedback');
      }
    } catch (error) {
      console.error('Error fetching feedback:', error);
      toast.error('Failed to fetch feedback');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedback();
  }, [filter]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleStatusUpdate = async (feedbackId, newStatus) => {
    try {
      setUpdatingStatus(true);
      const response = await axios.put(
        `http://localhost:3000/api/feedback/${feedbackId}/status`,
        { 
          status: newStatus,
          adminResponse: adminResponse || undefined
        }
      );

      if (response.data.success) {
        toast.success('Feedback status updated successfully');
        setShowModal(false);
        setAdminResponse('');
        setSelectedFeedback(null);
        fetchFeedback(pagination.currentPage);
      } else {
        toast.error(response.data.message || 'Failed to update status');
      }
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('Failed to update feedback status');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleDelete = async (feedbackId) => {
    if (!window.confirm('Are you sure you want to delete this feedback?')) {
      return;
    }

    try {
      const response = await axios.delete(`http://localhost:3000/api/feedback/${feedbackId}`);
      
      if (response.data.success) {
        toast.success('Feedback deleted successfully');
        fetchFeedback(pagination.currentPage);
      } else {
        toast.error(response.data.message || 'Failed to delete feedback');
      }
    } catch (error) {
      console.error('Error deleting feedback:', error);
      toast.error('Failed to delete feedback');
    }
  };

  const openModal = (feedbackItem) => {
    setSelectedFeedback(feedbackItem);
    setAdminResponse(feedbackItem.adminResponse || '');
    setShowModal(true);
  };

  const renderStars = (rating) => {
    return '★'.repeat(rating) + '☆'.repeat(5 - rating);
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: '#f39c12',
      reviewed: '#3498db',
      resolved: '#27ae60',
      closed: '#95a5a6'
    };
    return colors[status] || '#95a5a6';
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

  if (loading) {
    return (
      <div className="feedback-management">
        <div className="loading">Loading feedback...</div>
      </div>
    );
  }

  return (
    <div className="feedback-management">
      <div className="management-header">
        <h1>Feedback Management</h1>
        <p>Manage customer feedback and responses</p>
      </div>

      <div className="filters-section">
        <div className="filter-group">
          <label>Status:</label>
          <select 
            value={filter.status} 
            onChange={(e) => setFilter(prev => ({ ...prev, status: e.target.value }))}
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="reviewed">Reviewed</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>
        </div>

        <div className="filter-group">
          <label>Rating:</label>
          <select 
            value={filter.rating} 
            onChange={(e) => setFilter(prev => ({ ...prev, rating: e.target.value }))}
          >
            <option value="all">All Ratings</option>
            <option value="5">5 Stars</option>
            <option value="4">4 Stars</option>
            <option value="3">3 Stars</option>
            <option value="2">2 Stars</option>
            <option value="1">1 Star</option>
          </select>
        </div>

        <div className="filter-group">
          <label>Type:</label>
          <select 
            value={filter.feedbackType} 
            onChange={(e) => setFilter(prev => ({ ...prev, feedbackType: e.target.value }))}
          >
            <option value="all">All Types</option>
            <option value="product">Product</option>
            <option value="service">Service</option>
            <option value="delivery">Delivery</option>
            <option value="website">Website</option>
            <option value="general">General</option>
          </select>
        </div>
      </div>

      <div className="feedback-stats">
        <div className="stat-card">
          <h3>{pagination.totalFeedback}</h3>
          <p>Total Feedback</p>
        </div>
        <div className="stat-card">
          <h3>{feedback.filter(f => f.status === 'pending').length}</h3>
          <p>Pending</p>
        </div>
        <div className="stat-card">
          <h3>{feedback.filter(f => f.status === 'resolved').length}</h3>
          <p>Resolved</p>
        </div>
      </div>

      <div className="feedback-list">
        {feedback.length === 0 ? (
          <div className="no-feedback">
            <p>No feedback found matching your filters.</p>
          </div>
        ) : (
          feedback.map((item) => (
            <div key={item._id} className="feedback-card">
              <div className="feedback-header">
                <div className="customer-info">
                  <h3>{item.customerName}</h3>
                  <p>{item.email}</p>
                  <p>{item.phone}</p>
                </div>
                <div className="feedback-meta">
                  <div className="rating">
                    <span className="stars">{renderStars(item.rating)}</span>
                    <span className="rating-number">({item.rating}/5)</span>
                  </div>
                  <div 
                    className="status-badge"
                    style={{ backgroundColor: getStatusColor(item.status) }}
                  >
                    {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                  </div>
                </div>
              </div>

              <div className="feedback-content">
                <div className="feedback-type">
                  <strong>Type:</strong> {item.feedbackType.charAt(0).toUpperCase() + item.feedbackType.slice(1)}
                </div>
                <div className="feedback-subject">
                  <strong>Subject:</strong> {item.subject}
                </div>
                <div className="feedback-message">
                  <strong>Message:</strong> {item.message}
                </div>
                {item.adminResponse && (
                  <div className="admin-response">
                    <strong>Admin Response:</strong> {item.adminResponse}
                    {item.adminResponseDate && (
                      <span className="response-date">
                        ({formatDate(item.adminResponseDate)})
                      </span>
                    )}
                  </div>
                )}
              </div>

              <div className="feedback-actions">
                <button 
                  className="action-btn view-btn"
                  onClick={() => openModal(item)}
                >
                  View & Respond
                </button>
                <button 
                  className="action-btn delete-btn"
                  onClick={() => handleDelete(item._id)}
                >
                  Delete
                </button>
              </div>

              <div className="feedback-footer">
                <span className="date">Submitted: {formatDate(item.createdAt)}</span>
                {item.productId && <span className="product-id">Product: {item.productId}</span>}
                {item.orderId && <span className="order-id">Order: {item.orderId}</span>}
              </div>
            </div>
          ))
        )}
      </div>

      {pagination.totalPages > 1 && (
        <div className="pagination">
          <button 
            onClick={() => fetchFeedback(pagination.currentPage - 1)}
            disabled={!pagination.hasPrev}
            className="page-btn"
          >
            Previous
          </button>
          <span className="page-info">
            Page {pagination.currentPage} of {pagination.totalPages}
          </span>
          <button 
            onClick={() => fetchFeedback(pagination.currentPage + 1)}
            disabled={!pagination.hasNext}
            className="page-btn"
          >
            Next
          </button>
        </div>
      )}

      {/* Modal for viewing and responding to feedback */}
      {showModal && selectedFeedback && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Feedback Details</h2>
              <button 
                className="close-btn"
                onClick={() => setShowModal(false)}
              >
                ×
              </button>
            </div>

            <div className="modal-body">
              <div className="feedback-details">
                <div className="detail-row">
                  <strong>Customer:</strong> {selectedFeedback.customerName}
                </div>
                <div className="detail-row">
                  <strong>Email:</strong> {selectedFeedback.email}
                </div>
                <div className="detail-row">
                  <strong>Phone:</strong> {selectedFeedback.phone}
                </div>
                <div className="detail-row">
                  <strong>Rating:</strong> {renderStars(selectedFeedback.rating)} ({selectedFeedback.rating}/5)
                </div>
                <div className="detail-row">
                  <strong>Type:</strong> {selectedFeedback.feedbackType}
                </div>
                <div className="detail-row">
                  <strong>Subject:</strong> {selectedFeedback.subject}
                </div>
                <div className="detail-row">
                  <strong>Message:</strong> {selectedFeedback.message}
                </div>
                <div className="detail-row">
                  <strong>Status:</strong> 
                  <span 
                    className="status-badge"
                    style={{ backgroundColor: getStatusColor(selectedFeedback.status) }}
                  >
                    {selectedFeedback.status}
                  </span>
                </div>
              </div>

              <div className="admin-response-section">
                <label htmlFor="adminResponse">Admin Response:</label>
                <textarea
                  id="adminResponse"
                  value={adminResponse}
                  onChange={(e) => setAdminResponse(e.target.value)}
                  placeholder="Enter your response to the customer..."
                  rows={4}
                />
              </div>

              <div className="status-actions">
                <button 
                  className="status-btn pending"
                  onClick={() => handleStatusUpdate(selectedFeedback._id, 'pending')}
                  disabled={updatingStatus}
                >
                  Mark as Pending
                </button>
                <button 
                  className="status-btn reviewed"
                  onClick={() => handleStatusUpdate(selectedFeedback._id, 'reviewed')}
                  disabled={updatingStatus}
                >
                  Mark as Reviewed
                </button>
                <button 
                  className="status-btn resolved"
                  onClick={() => handleStatusUpdate(selectedFeedback._id, 'resolved')}
                  disabled={updatingStatus}
                >
                  Mark as Resolved
                </button>
                <button 
                  className="status-btn closed"
                  onClick={() => handleStatusUpdate(selectedFeedback._id, 'closed')}
                  disabled={updatingStatus}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FeedbackManagement;
