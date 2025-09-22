import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import './Products.css';

const ProductCard = ({ product }) => {
    const [isWishlisted, setIsWishlisted] = useState(false);
    const [loading, setLoading] = useState(false);

    const token = localStorage.getItem('token');

    const handleAddToWishlist = async () => {
        if (!token) {
            toast.error('Please login to add to wishlist');
            return;
        }

        setLoading(true);
        try {
            const response = await axios.post(
                'http://localhost:3000/api/wishlist/add',
                { productId: product._id },
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );

            if (response.data.success) {
                setIsWishlisted(true);
                toast.success('Added to wishlist!');
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to add to wishlist');
        } finally {
            setLoading(false);
        }
    };

    const handleAddToCart = async () => {
        if (!token) {
            toast.error('Please login to add to cart');
            return;
        }

        setLoading(true);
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
            const errorMessage = error.response?.data?.message || 'Failed to add to cart';
            if (errorMessage.includes('Insufficient inventory') || errorMessage.includes('out of stock')) {
                toast.error('This item is currently out of stock');
            } else {
                toast.error(errorMessage);
            }
        } finally {
            setLoading(false);
        }
    };

    const isOutOfStock = product.inventory?.status === 'out_of_stock' || product.stock === 0;

    return (
        <div className={`product-card ${isOutOfStock ? 'out-of-stock' : ''}`}>
            {isOutOfStock && (
                <div className="out-of-stock-badge">
                    Out of Stock
                </div>
            )}
            <div className="product-image">
                <img 
                    src={product.images[0] || '/placeholder-jewelry.jpg'} 
                    alt={product.name}
                    loading="lazy"
                    onLoad={(e) => {
                        e.target.style.opacity = '1';
                        e.target.style.filter = 'none';
                        e.target.style.transform = 'scale(1)';
                        // Hide loading spinner
                        const spinner = e.target.parentElement.querySelector('.loading-spinner');
                        if (spinner) spinner.style.display = 'none';
                    }}
                    onError={(e) => {
                        e.target.src = '/placeholder-jewelry.jpg';
                        e.target.style.objectFit = 'contain';
                        e.target.style.opacity = '1';
                        e.target.style.filter = 'none';
                        // Hide loading spinner
                        const spinner = e.target.parentElement.querySelector('.loading-spinner');
                        if (spinner) spinner.style.display = 'none';
                    }}
                    style={{
                        opacity: '0.8',
                        filter: 'blur(0.5px)',
                        transform: 'scale(0.98)',
                        transition: 'opacity 0.3s ease, filter 0.3s ease, transform 0.3s ease'
                    }}
                />
                <div className="loading-spinner" style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    width: '30px',
                    height: '30px',
                    border: '3px solid #ddd',
                    borderTop: '3px solid #667eea',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite',
                    zIndex: '2'
                }}></div>
                <div className="product-actions">
                    <button
                        className={`action-btn wishlist-btn ${isWishlisted ? 'active' : ''}`}
                        onClick={handleAddToWishlist}
                        disabled={loading}
                        title="Add to Wishlist"
                    >
                        ❤️
                    </button>
                    <button
                        className="action-btn cart-btn"
                        onClick={handleAddToCart}
                        disabled={loading || isOutOfStock}
                        title={isOutOfStock ? "Out of Stock" : "Add to Cart"}
                    >
                        🛒
                    </button>
                </div>
                {product.originalPrice && product.originalPrice > product.price && (
                    <div className="discount-badge">
                        {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% OFF
                    </div>
                )}
            </div>

            <div className="product-info">
                <Link to={`/products/${product._id}`} className="product-name">
                    {product.name}
                </Link>
                
                <div className="product-category">
                    {product.category} {product.subcategory && `• ${product.subcategory}`}
                </div>

                <div className="product-rating">
                    <div className="stars">
                        {[...Array(5)].map((_, i) => (
                            <span
                                key={i}
                                className={`star ${i < Math.floor(product.ratings?.average || 0) ? 'filled' : ''}`}
                            >
                                ⭐
                            </span>
                        ))}
                    </div>
                    <span className="rating-text">
                        {product.ratings?.average || 0} ({product.ratings?.count || 0})
                    </span>
                </div>

                <div className="product-price">
                    <span className="current-price">${product.price}</span>
                    {product.originalPrice && product.originalPrice > product.price && (
                        <span className="original-price">${product.originalPrice}</span>
                    )}
                </div>

                {((product.inventory?.quantity || product.stock || 0) < 5 && (product.inventory?.quantity || product.stock || 0) > 0) && (
                    <div className="low-stock">Only {product.inventory?.quantity || product.stock || 0} left!</div>
                )}

                {((product.inventory?.quantity || product.stock || 0) === 0) && (
                    <div className="out-of-stock">Out of Stock</div>
                )}
            </div>
        </div>
    );
};

export default ProductCard;
