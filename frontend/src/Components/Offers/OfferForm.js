import React, { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import './OfferForm.css';

const OfferForm = () => {
  const [formData, setFormData] = useState({
    customerName: '',
    email: '',
    phone: '',
    type: '',
    metal: '',
    karat: '',
    gems: [],
    ringSize: '',
    bangleSize: '',
    chainLength: '',
    quantity: 1,
    notes: ''
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleGemChange = (gem) => {
    setFormData(prev => ({
      ...prev,
      gems: prev.gems.includes(gem)
        ? prev.gems.filter(g => g !== gem)
        : [...prev.gems, gem]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axios.post('http://localhost:3000/api/offers/create', formData);
      
      if (response.data.success) {
        toast.success('Offer submitted successfully!');
        setFormData({
          customerName: '',
          email: '',
          phone: '',
          type: '',
          metal: '',
          karat: '',
          gems: [],
          ringSize: '',
          bangleSize: '',
          chainLength: '',
          quantity: 1,
          notes: ''
        });
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit offer');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="offer-page">
      <div className="offer-form">
        <h2>Submit Custom Jewelry Order</h2>
      <form onSubmit={handleSubmit}>
        {/* Customer Information */}
        <div className="form-section">
          <h3>Customer Information</h3>
          <input
            type="text"
            name="customerName"
            placeholder="Full Name"
            value={formData.customerName}
            onChange={handleChange}
            required
          />
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            required
          />
          <input
            type="tel"
            name="phone"
            placeholder="Phone Number"
            value={formData.phone}
            onChange={handleChange}
            required
          />
        </div>

        {/* Jewelry Selection */}
        <div className="form-section">
          <h3>Jewelry Selection</h3>
          <select name="type" value={formData.type} onChange={handleChange} required>
            <option value="">Select Type</option>
            <option value="ring">Ring</option>
            <option value="necklace_or_pendant">Necklace/Pendant</option>
            <option value="earrings">Earrings</option>
            <option value="bracelets_or_bangles">Bracelets/Bangles</option>
            <option value="other">Other</option>
          </select>

          <select name="metal" value={formData.metal} onChange={handleChange} required>
            <option value="">Select Metal</option>
            <option value="gold">Gold</option>
            <option value="silver">Silver</option>
          </select>

          {formData.metal === 'gold' && (
            <select name="karat" value={formData.karat} onChange={handleChange} required>
              <option value="">Select Karat</option>
              <option value="22">22K</option>
              <option value="24">24K</option>
            </select>
          )}
        </div>

        {/* Gems Selection */}
        <div className="form-section">
          <h3>Gems (Optional)</h3>
          {['diamond', 'ruby', 'sapphire', 'emerald'].map(gem => (
            <label key={gem}>
              <input
                type="checkbox"
                checked={formData.gems.includes(gem)}
                onChange={() => handleGemChange(gem)}
              />
              {gem.charAt(0).toUpperCase() + gem.slice(1)}
            </label>
          ))}
        </div>

        {/* Size and Quantity */}
        <div className="form-section">
          <h3>Size & Quantity</h3>
          {formData.type === 'ring' && (
            <input
              type="text"
              name="ringSize"
              placeholder="Ring Size"
              value={formData.ringSize}
              onChange={handleChange}
            />
          )}
          {formData.type === 'bracelets_or_bangles' && (
            <input
              type="text"
              name="bangleSize"
              placeholder="Bangle Size"
              value={formData.bangleSize}
              onChange={handleChange}
            />
          )}
          {formData.type === 'necklace_or_pendant' && (
            <input
              type="text"
              name="chainLength"
              placeholder="Chain Length"
              value={formData.chainLength}
              onChange={handleChange}
            />
          )}
          <input
            type="number"
            name="quantity"
            min="1"
            value={formData.quantity}
            onChange={handleChange}
          />
        </div>

        {/* Notes */}
        <div className="form-section">
          <h3>Additional Notes</h3>
          <textarea
            name="notes"
            placeholder="Any special requirements or notes..."
            value={formData.notes}
            onChange={handleChange}
          />
        </div>

        <button type="submit" disabled={loading}>
          {loading ? 'Submitting...' : 'Submit Offer'}
        </button>
      </form>
      </div>
    </div>
  );
};

export default OfferForm;
