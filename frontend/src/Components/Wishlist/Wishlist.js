import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import ShopButton from '../Common/ShopButton';
import './Wishlist.css';

const Wishlist = () => {
    const [wishlist, setWishlist] = useState([]);
    const [loading, setLoading] = useState(true);
    const [removing, setRemoving] = useState({});
    const [addingToCart, setAddingToCart] = useState({});
    const navigate = useNavigate();

    const token = localStorage.getItem('token');

    useEffect(() => {
        if (!token) {
            navigate('/login');
            return;
        }
        fetchWishlist();
    }, [token, navigate]); // eslint-disable-line react-hooks/exhaustive-deps

    const fetchWishlist = async () => {
        try {
            const response = await axios.get('http://localhost:3000/api/wishlist', {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (response.data.success) {
                setWishlist(response.data.data.wishlist);
            }
        } catch (error) {
            console.error('Error fetching wishlist:', error);
            toast.error('Failed to load wishlist');
        } finally {
            setLoading(false);
        }
    };

    const removeFromWishlist = async (productId) => {
        setRemoving(prev => ({ ...prev, [productId]: true }));
        
        try {
            const response = await axios.delete(
                `http://localhost:3000/api/wishlist/remove/${productId}`,
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );

            if (response.data.success) {
                setWishlist(prev => prev.filter(item => item.product._id !== productId));
                toast.success('Removed from wishlist');
            }
        } catch (error) {
            console.error('Error removing from wishlist:', error);
            toast.error('Failed to remove from wishlist');
        } finally {
            setRemoving(prev => ({ ...prev, [productId]: false }));
        }
    };

    const addToCart = async (product) => {
        setAddingToCart(prev => ({ ...prev, [product._id]: true }));
        
        try {
            const response = await axios.post(
                'http://localhost:3000/api/cart/add',
                {
                    productId: product._id,
                    quantity: 1,
                    customization: {}
                },
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );

            if (response.data.success) {
                toast.success('Added to cart!');
            }
        } catch (error) {
            console.error('Error adding to cart:', error);
            toast.error('Failed to add to cart');
        } finally {
            setAddingToCart(prev => ({ ...prev, [product._id]: false }));
        }
    };

    const clearWishlist = async () => {
        try {
            // Remove all items one by one
            for (const item of wishlist) {
                await axios.delete(
                    `http://localhost:3000/api/wishlist/remove/${item.product._id}`,
                    {
                        headers: { Authorization: `Bearer ${token}` }
                    }
                );
            }
            setWishlist([]);
            toast.success('Wishlist cleared');
        } catch (error) {
            console.error('Error clearing wishlist:', error);
            toast.error('Failed to clear wishlist');
        }
    };

    if (loading) {
        return (
            <div className="wishlist-container">
                <div className="loading">Loading your wishlist...</div>
            </div>
        );
    }

    if (wishlist.length === 0) {
        return (
            <div className="wishlist-container">
                <div className="empty-wishlist">
                    <h1>My Wishlist</h1>
                    <div className="empty-state">
                        <div className="empty-icon">❤️</div>
                        <h2>Your wishlist is empty</h2>
                        <p>Start adding items you love to your wishlist!</p>
                        <Link to="/products">
                            <ShopButton variant="primary" size="large">
                                Browse Products
                            </ShopButton>
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="wishlist-container">
            <div className="wishlist-header">
                <h1>My Wishlist ({wishlist.length} items)</h1>
                <ShopButton 
                    variant="outline" 
                    size="medium"
                    onClick={clearWishlist}
                >
                    Clear All
                </ShopButton>
            </div>

            <div className="wishlist-grid">
                {wishlist.map((item) => (
                    <div key={item._id} className="wishlist-item">
                        <Link to={`/products/${item.product._id}`} className="item-link">
                            <div className="item-image">
                                <img 
                                    src={item.product.images[0] || '/placeholder-jewelry.jpg'} 
                                    alt={item.product.name}
                                    onError={(e) => {
                                        e.target.src = '/placeholder-jewelry.jpg';
                                    }}
                                />
                                <div className="item-overlay">
                                    <button
                                        className="remove-btn"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            removeFromWishlist(item.product._id);
                                        }}
                                        disabled={removing[item.product._id]}
                                    >
                                        {removing[item.product._id] ? '⏳' : '❌'}
                                    </button>
                                </div>
                            </div>
                        </Link>

                        <div className="item-details">
                            <h3 className="item-name">{item.product.name}</h3>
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

                            <div className="item-actions">
                                <ShopButton 
                                    variant="primary" 
                                    size="small"
                                    onClick={() => addToCart(item.product)}
                                    disabled={addingToCart[item.product._id]}
                                >
                                    {addingToCart[item.product._id] ? '⏳' : '🛒'} Add to Cart
                                </ShopButton>
                                <Link to={`/products/${item.product._id}`}>
                                    <ShopButton variant="outline" size="small">
                                        View Details
                                    </ShopButton>
                                </Link>
                            </div>

                            <div className="added-date">
                                Added {formatDate(item.addedAt)}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

// Helper function to format date
const formatDate = (date) => {
    const now = new Date();
    const added = new Date(date);
    const diffInDays = Math.floor((now - added) / (1000 * 60 * 60 * 24));

    if (diffInDays === 0) {
        return 'today';
    } else if (diffInDays === 1) {
        return 'yesterday';
    } else if (diffInDays < 7) {
        return `${diffInDays} days ago`;
    } else {
        return added.toLocaleDateString();
    }
};

export default Wishlist;
