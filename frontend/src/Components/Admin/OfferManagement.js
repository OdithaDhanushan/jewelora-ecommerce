import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import './OfferManagement.css';

const OfferManagement = () => {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    fetchOffers();
  }, [statusFilter]); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchOffers = async () => {
    try {
      const token = localStorage.getItem('token');
      const url = statusFilter 
        ? `http://localhost:3000/api/offers/all?status=${statusFilter}`
        : 'http://localhost:3000/api/offers/all';
      
      const response = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setOffers(response.data.data.offers);
    } catch (error) {
      toast.error('Failed to fetch offers');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, newStatus) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`http://localhost:3000/api/offers/${id}/status`, 
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Status updated successfully');
      fetchOffers();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const deleteOffer = async (id) => {
    if (window.confirm('Are you sure you want to delete this offer?')) {
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`http://localhost:3000/api/offers/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        toast.success('Offer deleted successfully');
        fetchOffers();
      } catch (error) {
        toast.error('Failed to delete offer');
      }
    }
  };

  if (loading) return <div className="loading">Loading offers...</div>;

  return (
    <div className="offer-management">
      <h2>Offer Management</h2>
      
      <div className="filters">
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All Statuses</option>
          <option value="new">New</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="ongoing">Ongoing</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      <div className="offers-list">
        {offers.length === 0 ? (
          <div className="no-offers">No offers found</div>
        ) : (
          offers.map(offer => (
            <div key={offer._id} className="offer-card">
              <div className="offer-header">
                <h3>{offer.customerName}</h3>
                <span className={`status status-${offer.status}`}>{offer.status}</span>
              </div>
              
              <div className="offer-details">
                <div className="detail-row">
                  <span className="label">Email:</span>
                  <span className="value">{offer.email}</span>
                </div>
                <div className="detail-row">
                  <span className="label">Phone:</span>
                  <span className="value">{offer.phone}</span>
                </div>
                <div className="detail-row">
                  <span className="label">Type:</span>
                  <span className="value">{offer.type.replace('_', ' ')}</span>
                </div>
                <div className="detail-row">
                  <span className="label">Metal:</span>
                  <span className="value">{offer.metal} {offer.karat && `(${offer.karat}K)`}</span>
                </div>
                <div className="detail-row">
                  <span className="label">Gems:</span>
                  <span className="value">{offer.gems.length > 0 ? offer.gems.join(', ') : 'None'}</span>
                </div>
                <div className="detail-row">
                  <span className="label">Quantity:</span>
                  <span className="value">{offer.quantity}</span>
                </div>
                <div className="detail-row">
                  <span className="label">Subtotal:</span>
                  <span className="value price">LKR {offer.subtotalLkr.toLocaleString()}</span>
                </div>
                {offer.notes && (
                  <div className="detail-row">
                    <span className="label">Notes:</span>
                    <span className="value">{offer.notes}</span>
                  </div>
                )}
                <div className="detail-row">
                  <span className="label">Created:</span>
                  <span className="value">{new Date(offer.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
              
              <div className="offer-actions">
                <select 
                  value={offer.status} 
                  onChange={(e) => updateStatus(offer._id, e.target.value)}
                  className="status-select"
                >
                  <option value="new">New</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                  <option value="ongoing">Ongoing</option>
                  <option value="completed">Completed</option>
                </select>
                <button 
                  onClick={() => deleteOffer(offer._id)}
                  className="delete-btn"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default OfferManagement;
