import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './RecentlyViewed.css';

const RecentlyViewed = ({ limit = 8, title = "Recently Viewed", showTitle = true }) => {
    const [recentlyViewed, setRecentlyViewed] = useState([]);
    const [loading, setLoading] = useState(true);
    
    const token = localStorage.getItem('token');

    const fetchRecentlyViewed = useCallback(async () => {
        try {
            const response = await axios.get(
                `http://localhost:3000/api/recently-viewed?limit=${limit}`,
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (response.data.success) {
                setRecentlyViewed(response.data.data.recentlyViewed);
            }
        } catch (error) {
            console.error('Error fetching recently viewed:', error);
        } finally {
            setLoading(false);
        }
    }, [token, limit]);

    useEffect(() => {
        if (token) {
            fetchRecentlyViewed();
        } else {
            setLoading(false);
        }
    }, [token, fetchRecentlyViewed]);

    const removeFromRecentlyViewed = async (productId) => {
        try {
            await axios.delete(
                `http://localhost:3000/api/recently-viewed/${productId}`,
                { headers: { Authorization: `Bearer ${token}` } }
            );

            setRecentlyViewed(prev => prev.filter(item => item.product._id !== productId));
        } catch (error) {
            console.error('Error removing from recently viewed:', error);
        }
    };

    const clearAllRecentlyViewed = async () => {
        try {
            await axios.delete(
                'http://localhost:3000/api/recently-viewed',
                { headers: { Authorization: `Bearer ${token}` } }
            );

            setRecentlyViewed([]);
        } catch (error) {
            console.error('Error clearing recently viewed:', error);
        }
    };

    if (!token || loading) {
        return loading ? (
            <div className="recently-viewed-loading">
                <div className="loading-spinner"></div>
            </div>
        ) : null;
    }

    if (recentlyViewed.length === 0) {
        return null;
    }

    return (
        <div className="recently-viewed-container">
            {showTitle && (
                <div className="recently-viewed-header">
                    <h3>{title}</h3>
                    <button 
                        onClick={clearAllRecentlyViewed}
                        className="clear-all-btn"
                        title="Clear all recently viewed"
                    >
                        Clear All
                    </button>
                </div>
            )}

            <div className="recently-viewed-grid">
                {recentlyViewed.map((item) => (
                    <div key={item._id} className="recently-viewed-item">
                        <button
                            onClick={() => removeFromRecentlyViewed(item.product._id)}
                            className="remove-item-btn"
                            title="Remove from recently viewed"
                        >
                            ×
                        </button>

                        <Link to={`/products/${item.product._id}`} className="item-link">
                            <div className="item-image">
                                <img 
                                    src={item.product.images[0] || '/placeholder-jewelry.jpg'} 
                                    alt={item.product.name}
                                    onError={(e) => {
                                        e.target.src = '/placeholder-jewelry.jpg';
                                    }}
                                />
                                
                                {item.product.inventory?.quantity === 0 && (
                                    <div className="out-of-stock-overlay">
                                        Out of Stock
                                    </div>
                                )}
                            </div>

                            <div className="item-details">
                                <h4 className="item-name">{item.product.name}</h4>
                                <div className="item-category">{item.product.category}</div>
                                
                                <div className="item-rating">
                                    <div className="stars">
                                        {[...Array(5)].map((_, i) => (
                                            <span
                                                key={i}
                                                className={`star ${i < Math.floor(item.product.ratings?.average || 0) ? 'filled' : ''}`}
                                            >
                                                ⭐
                                            </span>
                                        ))}
                                    </div>
                                    <span className="rating-count">
                                        ({item.product.ratings?.count || 0})
                                    </span>
                                </div>

                                <div className="item-price">
                                    <span className="current-price">${item.product.price}</span>
                                    {item.product.originalPrice && item.product.originalPrice > item.product.price && (
                                        <span className="original-price">${item.product.originalPrice}</span>
                                    )}
                                </div>

                                <div className="viewed-time">
                                    Viewed {formatViewedTime(item.viewedAt)}
                                </div>
                            </div>
                        </Link>
                    </div>
                ))}
            </div>
        </div>
    );
};

// Helper function to format viewed time
const formatViewedTime = (viewedAt) => {
    const now = new Date();
    const viewed = new Date(viewedAt);
    const diffInMinutes = Math.floor((now - viewed) / (1000 * 60));

    if (diffInMinutes < 1) {
        return 'just now';
    } else if (diffInMinutes < 60) {
        return `${diffInMinutes}m ago`;
    } else if (diffInMinutes < 1440) { // 24 hours
        const hours = Math.floor(diffInMinutes / 60);
        return `${hours}h ago`;
    } else {
        const days = Math.floor(diffInMinutes / 1440);
        return `${days}d ago`;
    }
};

export default RecentlyViewed;