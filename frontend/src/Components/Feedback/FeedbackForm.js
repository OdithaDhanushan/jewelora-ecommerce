import React, { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import './FeedbackForm.css';

const FeedbackForm = () => {
  const [formData, setFormData] = useState({
    customerName: '',
    email: '',
    phone: '',
    rating: 5,
    feedbackType: 'general',
    subject: '',
    message: '',
    productId: '',
    orderId: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const feedbackTypes = [
    { value: 'product', label: 'Product Feedback' },
    { value: 'service', label: 'Customer Service' },
    { value: 'delivery', label: 'Delivery Experience' },
    { value: 'website', label: 'Website Experience' },
    { value: 'general', label: 'General Feedback' }
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleRatingChange = (rating) => {
    setFormData(prev => ({
      ...prev,
      rating: rating
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await axios.post('http://localhost:3000/api/feedback', formData);
      
      if (response.data.success) {
        toast.success('Feedback submitted successfully! Thank you for your input.');
        // Reset form
        setFormData({
          customerName: '',
          email: '',
          phone: '',
          rating: 5,
          feedbackType: 'general',
          subject: '',
          message: '',
          productId: '',
          orderId: ''
        });
      } else {
        toast.error(response.data.message || 'Failed to submit feedback');
      }
    } catch (error) {
      console.error('Error submitting feedback:', error);
      toast.error(error.response?.data?.message || 'Failed to submit feedback. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStars = () => {
    return (
      <div className="rating-stars">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            className={`star ${star <= formData.rating ? 'active' : ''}`}
            onClick={() => handleRatingChange(star)}
            disabled={isSubmitting}
          >
            ★
          </button>
        ))}
        <span className="rating-text">
          {formData.rating === 1 && 'Poor'}
          {formData.rating === 2 && 'Fair'}
          {formData.rating === 3 && 'Good'}
          {formData.rating === 4 && 'Very Good'}
          {formData.rating === 5 && 'Excellent'}
        </span>
      </div>
    );
  };

  return (
    <div className="feedback-page">
      <div className="feedback-container">
        <div className="feedback-header">
          <h1>Share Your Feedback</h1>
          <p>We value your opinion and would love to hear about your experience with Jewelora.</p>
        </div>

        <form onSubmit={handleSubmit} className="feedback-form">
          <div className="form-section">
            <h3>Personal Information</h3>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="customerName">Full Name *</label>
                <input
                  type="text"
                  id="customerName"
                  name="customerName"
                  value={formData.customerName}
                  onChange={handleChange}
                  required
                  disabled={isSubmitting}
                  placeholder="Enter your full name"
                />
              </div>
              <div className="form-group">
                <label htmlFor="email">Email Address *</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  disabled={isSubmitting}
                  placeholder="Enter your email address"
                />
              </div>
            </div>
            <div className="form-group">
              <label htmlFor="phone">Phone Number *</label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                required
                disabled={isSubmitting}
                placeholder="Enter your phone number"
              />
            </div>
          </div>

          <div className="form-section">
            <h3>Feedback Details</h3>
            <div className="form-group">
              <label>Rating *</label>
              {renderStars()}
            </div>
            <div className="form-group">
              <label htmlFor="feedbackType">Feedback Type *</label>
              <select
                id="feedbackType"
                name="feedbackType"
                value={formData.feedbackType}
                onChange={handleChange}
                required
                disabled={isSubmitting}
              >
                {feedbackTypes.map(type => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="subject">Subject *</label>
              <input
                type="text"
                id="subject"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                required
                disabled={isSubmitting}
                placeholder="Brief description of your feedback"
                maxLength={200}
              />
            </div>
            <div className="form-group">
              <label htmlFor="message">Message *</label>
              <textarea
                id="message"
                name="message"
                value={formData.message}
                onChange={handleChange}
                required
                disabled={isSubmitting}
                placeholder="Please share your detailed feedback..."
                rows={6}
                maxLength={1000}
              />
              <div className="char-count">
                {formData.message.length}/1000 characters
              </div>
            </div>
          </div>

          <div className="form-section">
            <h3>Optional Information</h3>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="productId">Product ID (if applicable)</label>
                <input
                  type="text"
                  id="productId"
                  name="productId"
                  value={formData.productId}
                  onChange={handleChange}
                  disabled={isSubmitting}
                  placeholder="Enter product ID if feedback is about a specific product"
                />
              </div>
              <div className="form-group">
                <label htmlFor="orderId">Order ID (if applicable)</label>
                <input
                  type="text"
                  id="orderId"
                  name="orderId"
                  value={formData.orderId}
                  onChange={handleChange}
                  disabled={isSubmitting}
                  placeholder="Enter order ID if feedback is about a specific order"
                />
              </div>
            </div>
          </div>

          <div className="form-actions">
            <button
              type="submit"
              className="submit-btn"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Submitting...' : 'Submit Feedback'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FeedbackForm;
