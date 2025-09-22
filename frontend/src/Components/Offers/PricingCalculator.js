import React, { useState } from 'react';
import './PricingCalculator.css';

const PricingCalculator = () => {
  const [formData, setFormData] = useState({
    type: '',
    metal: '',
    karat: '',
    gems: [],
    quantity: 1
  });

  const [calculatedPrice, setCalculatedPrice] = useState(0);

  const BASE_TYPE_PRICE_LKR = {
    ring: 50000,
    necklace_or_pendant: 120000,
    earrings: 80000,
    bracelets_or_bangles: 100000,
    other: 60000,
  };

  const METAL_BASE_MULTIPLIER = {
    gold: 1.0,
    silver: 0.5,
  };

  const KARAT_MULTIPLIER = {
    k22: 1.0,
    k24: 1.15,
  };

  const GEM_PRICE_LKR = {
    diamond: 150000,
    ruby: 40000,
    sapphire: 60000,
    emerald: 70000,
  };

  const normalizeType = (type) => {
    switch (type) {
      case 'rings':
      case 'ring':
        return 'ring';
      case 'necklace':
      case 'pendant':
      case 'necklace_or_pendant':
        return 'necklace_or_pendant';
      case 'earrings':
        return 'earrings';
      case 'bracelets':
      case 'bangles':
      case 'bracelets_or_bangles':
        return 'bracelets_or_bangles';
      default:
        return 'other';
    }
  };

  const calculatePrice = () => {
    const { type, metal, karat, gems, quantity } = formData;
    
    if (!type || !metal) return 0;

    const normalizedType = normalizeType(type);
    const baseTypePrice = BASE_TYPE_PRICE_LKR[normalizedType] ?? BASE_TYPE_PRICE_LKR.other;
    const metalMultiplier = METAL_BASE_MULTIPLIER[metal] ?? 1.0;

    let karatMultiplier = 1.0;
    if (metal === 'gold') {
      if (karat === '24') karatMultiplier = KARAT_MULTIPLIER.k24;
      else karatMultiplier = KARAT_MULTIPLIER.k22;
    }

    const gemsTotal = gems.reduce((sum, gem) => sum + (GEM_PRICE_LKR[gem] ?? 0), 0);
    const itemPrice = baseTypePrice * metalMultiplier * karatMultiplier + gemsTotal;
    const subtotal = Math.max(0, Math.round(itemPrice * quantity));
    
    return subtotal;
  };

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

  const handleCalculate = () => {
    const price = calculatePrice();
    setCalculatedPrice(price);
  };

  return (
    <div className="pricing-calculator">
      <h2>💎 Jewelry Price Calculator</h2>
      <p>Calculate the price of your custom jewelry before placing an order!</p>
      
      <div className="calculator-form">
        <div className="form-group">
          <label>Jewelry Type:</label>
          <select name="type" value={formData.type} onChange={handleChange}>
            <option value="">Select Type</option>
            <option value="ring">Ring (LKR 50,000)</option>
            <option value="necklace_or_pendant">Necklace/Pendant (LKR 120,000)</option>
            <option value="earrings">Earrings (LKR 80,000)</option>
            <option value="bracelets_or_bangles">Bracelets/Bangles (LKR 100,000)</option>
            <option value="other">Other (LKR 60,000)</option>
          </select>
        </div>

        <div className="form-group">
          <label>Metal:</label>
          <select name="metal" value={formData.metal} onChange={handleChange}>
            <option value="">Select Metal</option>
            <option value="gold">Gold (1.0x)</option>
            <option value="silver">Silver (0.5x)</option>
          </select>
        </div>

        {formData.metal === 'gold' && (
          <div className="form-group">
            <label>Karat:</label>
            <select name="karat" value={formData.karat} onChange={handleChange}>
              <option value="">Select Karat</option>
              <option value="22">22K (1.0x)</option>
              <option value="24">24K (1.15x)</option>
            </select>
          </div>
        )}

        <div className="form-group">
          <label>Gems (Optional):</label>
          <div className="gems-grid">
            {Object.entries(GEM_PRICE_LKR).map(([gem, price]) => (
              <label key={gem} className="gem-option">
                <input
                  type="checkbox"
                  checked={formData.gems.includes(gem)}
                  onChange={() => handleGemChange(gem)}
                />
                <span className="gem-name">{gem.charAt(0).toUpperCase() + gem.slice(1)}</span>
                <span className="gem-price">LKR {price.toLocaleString()}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label>Quantity:</label>
          <input
            type="number"
            name="quantity"
            min="1"
            value={formData.quantity}
            onChange={handleChange}
          />
        </div>

        <button onClick={handleCalculate} className="calculate-btn">
          Calculate Price
        </button>

        {calculatedPrice > 0 && (
          <div className="price-result">
            <h3>💰 Estimated Price</h3>
            <div className="price-breakdown">
              <div className="price-item">
                <span>Base Price:</span>
                <span>LKR {formData.type ? BASE_TYPE_PRICE_LKR[normalizeType(formData.type)]?.toLocaleString() : '0'}</span>
              </div>
              {formData.metal && (
                <div className="price-item">
                  <span>Metal ({formData.metal}):</span>
                  <span>{METAL_BASE_MULTIPLIER[formData.metal]}x</span>
                </div>
              )}
              {formData.karat && (
                <div className="price-item">
                  <span>Karat ({formData.karat}K):</span>
                  <span>{KARAT_MULTIPLIER[`k${formData.karat}`]}x</span>
                </div>
              )}
              {formData.gems.length > 0 && (
                <div className="price-item">
                  <span>Gems:</span>
                  <span>LKR {formData.gems.reduce((sum, gem) => sum + GEM_PRICE_LKR[gem], 0).toLocaleString()}</span>
                </div>
              )}
              <div className="price-item">
                <span>Quantity:</span>
                <span>{formData.quantity}</span>
              </div>
              <div className="price-item total">
                <span><strong>Total:</strong></span>
                <span><strong>LKR {calculatedPrice.toLocaleString()}</strong></span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PricingCalculator;
