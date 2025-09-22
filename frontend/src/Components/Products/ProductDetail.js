import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useCart } from '../../Context/CartContext';
import RecentlyViewed from './RecentlyViewed';
import './Products.css';

const ProductDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selectedImage, setSelectedImage] = useState(0);
    const [customization, setCustomization] = useState({
        material: '',
        gemstone: '',
        size: '',
        engraving: ''
    });
    const [quantity, setQuantity] = useState(1);
    const [isWishlisted, setIsWishlisted] = useState(false);
    const { addToCart } = useCart();

    useEffect(() => {
        fetchProduct();
    }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

    useEffect(() => {
        // Track recently viewed when product is loaded
        if (product) {
            trackRecentlyViewed();
        }
    }, [product]); // eslint-disable-line react-hooks/exhaustive-deps

    const fetchProduct = async () => {
        try {
            const response = await axios.get(`http://localhost:3000/api/products/${id}`);
            if (response.data.success) {
                setProduct(response.data.data.product);
                setCustomization({
                    material: response.data.data.product.materials[0]?.name || '',
                    gemstone: response.data.data.product.gemstones[0]?.name || '',
                    size: response.data.data.product.sizes[0]?.name || '',
                    engraving: ''
                });
            }
        } catch (error) {
            toast.error('Product not found');
        } finally {
            setLoading(false);
        }
    };

    const trackRecentlyViewed = async () => {
        const token = localStorage.getItem('token');
        if (!token || !product) return;

        try {
            await axios.post(
                'http://localhost:3000/api/recently-viewed/add',
                { productId: product._id },
                { headers: { Authorization: `Bearer ${token}` } }
            );
        } catch (error) {
            // Silently fail - recently viewed is not critical functionality
            console.log('Failed to track recently viewed:', error);
        }
    };

    const handleAddToCart = async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            toast.error('Please login to add to cart');
            navigate('/login');
            return;
        }

        // Check if product is out of stock
        const isOutOfStock = product.inventory?.status === 'out_of_stock' || product.stock === 0;
        if (isOutOfStock) {
            toast.error('This item is currently out of stock');
            return;
        }

        try {
            await addToCart(product._id, quantity, customization);
            toast.success('Added to cart!');
        } catch (error) {
            console.error('Add to cart error:', error);
            if (error.response?.status === 401) {
                toast.error('Your session has expired. Please login again.');
                localStorage.removeItem('token');
                setTimeout(() => navigate('/login'), 2000);
            } else {
                const errorMessage = error.response?.data?.message || error.message || 'Failed to add to cart';
                if (errorMessage.includes('Insufficient inventory') || errorMessage.includes('out of stock')) {
                    toast.error('This item is currently out of stock');
                } else {
                    toast.error(errorMessage);
                }
            }
        }
    };

    const handleAddToWishlist = async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            toast.error('Please login to add to wishlist');
            return;
        }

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
            console.error('Add to wishlist error:', error);
            if (error.response?.status === 401) {
                toast.error('Your session has expired. Please login again.');
                localStorage.removeItem('token');
                setTimeout(() => window.location.href = '/login', 2000);
            } else {
                toast.error(error.response?.data?.message || 'Failed to add to wishlist');
            }
        }
    };

    const handleBuyNow = async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            toast.error('Please login to proceed with purchase');
            navigate('/login');
            return;
        }

        // Check if product is out of stock
        const isOutOfStock = product.inventory?.status === 'out_of_stock' || product.stock === 0;
        if (isOutOfStock) {
            toast.error('This item is currently out of stock');
            return;
        }

        try {
            // First add to cart
            await addToCart(product._id, quantity, customization);
            toast.success('Added to cart! Redirecting to checkout...');
            // Redirect to checkout page
            setTimeout(() => {
                navigate('/checkout');
            }, 1000);
        } catch (error) {
            console.error('Buy now error:', error);
            if (error.response?.status === 401) {
                toast.error('Your session has expired. Please login again.');
                localStorage.removeItem('token');
                setTimeout(() => navigate('/login'), 2000);
            } else {
                const errorMessage = error.response?.data?.message || error.message || 'Failed to proceed with purchase';
                if (errorMessage.includes('Insufficient inventory') || errorMessage.includes('out of stock')) {
                    toast.error('This item is currently out of stock');
                } else {
                    toast.error(errorMessage);
                }
            }
        }
    };

    if (loading) {
        return <div className="loading">Loading product...</div>;
    }

    if (!product) {
        return <div className="error">Product not found</div>;
    }

    const isOutOfStock = product.inventory?.status === 'out_of_stock' || product.stock === 0;

    console.log('ProductDetail rendering with product:', product.name);

    return (
        <div className="product-detail-container">
            <div className="product-detail">
                <div className="product-images">
                    <div className="main-image">
                        <img src={product.images[selectedImage] || '/placeholder-jewelry.jpg'} alt={product.name} />
                    </div>
                    <div className="image-thumbnails">
                        {product.images.map((image, index) => (
                            <img
                                key={index}
                                src={image}
                                alt={`${product.name} ${index + 1}`}
                                className={selectedImage === index ? 'active' : ''}
                                onClick={() => setSelectedImage(index)}
                            />
                        ))}
                    </div>
                </div>

                <div className="product-info">
                    <h1>{product.name}</h1>
                    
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
                        <span>{product.ratings?.average || 0} ({product.ratings?.count || 0} reviews)</span>
                    </div>

                    <div className="product-price">
                        <span className="current-price">${product.price}</span>
                        {product.originalPrice && product.originalPrice > product.price && (
                            <span className="original-price">${product.originalPrice}</span>
                        )}
                    </div>

                    <p className="product-description">{product.description}</p>

                    {/* Customization Options */}
                    {product.materials && product.materials.length > 0 && (
                        <div className="customization-group">
                            <label>Material</label>
                            <select
                                value={customization.material}
                                onChange={(e) => setCustomization({...customization, material: e.target.value})}
                            >
                                {product.materials.map(material => (
                                    <option key={material.name} value={material.name}>
                                        {material.name} {material.price > 0 && `(+$${material.price})`}
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}

                    {product.gemstones && product.gemstones.length > 0 && (
                        <div className="customization-group">
                            <label>Gemstone</label>
                            <select
                                value={customization.gemstone}
                                onChange={(e) => setCustomization({...customization, gemstone: e.target.value})}
                            >
                                {product.gemstones.map(gemstone => (
                                    <option key={gemstone.name} value={gemstone.name}>
                                        {gemstone.name} {gemstone.price > 0 && `(+$${gemstone.price})`}
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}

                    {product.sizes && product.sizes.length > 0 && (
                        <div className="customization-group">
                            <label>Size</label>
                            <select
                                value={customization.size}
                                onChange={(e) => setCustomization({...customization, size: e.target.value})}
                            >
                                {product.sizes.map(size => (
                                    <option key={size.name} value={size.name}>
                                        {size.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}

                    {product.customizationOptions?.engraving && (
                        <div className="customization-group">
                            <label>Engraving</label>
                            <input
                                type="text"
                                placeholder="Enter engraving text"
                                value={customization.engraving}
                                onChange={(e) => setCustomization({...customization, engraving: e.target.value})}
                            />
                            <small>Additional ${product.customizationOptions.engravingPrice}</small>
                        </div>
                    )}

                    <div className="quantity-selector">
                        <label>Quantity</label>
                        <div className="quantity-controls">
                            <button onClick={() => setQuantity(Math.max(1, quantity - 1))}>-</button>
                            <span>{quantity}</span>
                            <button onClick={() => setQuantity(quantity + 1)}>+</button>
                        </div>
                    </div>

                    {/* Purchase Options Section */}
                    <div style={{
                        marginTop: '30px',
                        padding: '25px',
                        backgroundColor: '#f8f9ff',
                        border: '3px solid #667eea',
                        borderRadius: '12px',
                        boxShadow: '0 4px 15px rgba(102, 126, 234, 0.2)'
                    }}>
                        <h3 style={{ 
                            marginBottom: '20px', 
                            color: '#333', 
                            fontSize: '20px',
                            textAlign: 'center',
                            fontWeight: '700'
                        }}>
                            🛍️ Purchase Options
                        </h3>
                        
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                            <button 
                                onClick={handleAddToCart}
                                disabled={isOutOfStock}
                                style={{ 
                                    backgroundColor: isOutOfStock ? '#ccc' : '#667eea', 
                                    color: 'white',
                                    padding: '18px 25px',
                                    fontSize: '18px',
                                    fontWeight: '700',
                                    border: 'none',
                                    borderRadius: '10px',
                                    cursor: isOutOfStock ? 'not-allowed' : 'pointer',
                                    width: '100%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '10px',
                                    transition: 'all 0.3s ease',
                                    boxShadow: isOutOfStock ? 'none' : '0 4px 12px rgba(102, 126, 234, 0.3)',
                                    opacity: isOutOfStock ? 0.6 : 1
                                }}
                                onMouseOver={(e) => {
                                    if (!isOutOfStock) {
                                        e.target.style.backgroundColor = '#5a6fd8';
                                        e.target.style.transform = 'translateY(-2px)';
                                    }
                                }}
                                onMouseOut={(e) => {
                                    if (!isOutOfStock) {
                                        e.target.style.backgroundColor = '#667eea';
                                        e.target.style.transform = 'translateY(0)';
                                    }
                                }}
                            >
                                {isOutOfStock ? '❌ Out of Stock' : '🛒 Add to Cart'}
                            </button>
                            
                            <button 
                                onClick={handleBuyNow}
                                disabled={isOutOfStock}
                                style={{ 
                                    backgroundColor: isOutOfStock ? '#ccc' : '#28a745', 
                                    color: 'white',
                                    padding: '18px 25px',
                                    fontSize: '18px',
                                    fontWeight: '700',
                                    border: 'none',
                                    borderRadius: '10px',
                                    cursor: isOutOfStock ? 'not-allowed' : 'pointer',
                                    width: '100%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '10px',
                                    transition: 'all 0.3s ease',
                                    boxShadow: isOutOfStock ? 'none' : '0 4px 12px rgba(40, 167, 69, 0.3)',
                                    opacity: isOutOfStock ? 0.6 : 1
                                }}
                                onMouseOver={(e) => {
                                    if (!isOutOfStock) {
                                        e.target.style.backgroundColor = '#218838';
                                        e.target.style.transform = 'translateY(-2px)';
                                    }
                                }}
                                onMouseOut={(e) => {
                                    if (!isOutOfStock) {
                                        e.target.style.backgroundColor = '#28a745';
                                        e.target.style.transform = 'translateY(0)';
                                    }
                                }}
                            >
                                {isOutOfStock ? '❌ Out of Stock' : '💳 Buy Now'}
                            </button>
                            
                            <button 
                                onClick={handleAddToWishlist}
                                style={{ 
                                    backgroundColor: isWishlisted ? '#28a745' : 'transparent',
                                    color: isWishlisted ? 'white' : '#667eea',
                                    padding: '15px 20px',
                                    fontSize: '16px',
                                    fontWeight: '600',
                                    border: '2px solid #667eea',
                                    borderRadius: '8px',
                                    cursor: 'pointer',
                                    width: '100%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '8px',
                                    transition: 'all 0.3s ease'
                                }}
                                onMouseOver={(e) => {
                                    if (!isWishlisted) {
                                        e.target.style.backgroundColor = '#667eea';
                                        e.target.style.color = 'white';
                                    }
                                }}
                                onMouseOut={(e) => {
                                    if (!isWishlisted) {
                                        e.target.style.backgroundColor = 'transparent';
                                        e.target.style.color = '#667eea';
                                    }
                                }}
                            >
                                ❤️ {isWishlisted ? "In Wishlist" : "Add to Wishlist"}
                            </button>
                            
                            <button 
                                onClick={() => {
                                    if (navigator.share) {
                                        navigator.share({
                                            title: product.name,
                                            text: product.description,
                                            url: window.location.href
                                        });
                                    } else {
                                        navigator.clipboard.writeText(window.location.href);
                                        toast.success('Link copied to clipboard!');
                                    }
                                }}
                                style={{ 
                                    backgroundColor: 'transparent',
                                    color: '#667eea',
                                    padding: '12px 16px',
                                    fontSize: '14px',
                                    fontWeight: '600',
                                    border: '1px solid #ddd',
                                    borderRadius: '8px',
                                    cursor: 'pointer',
                                    width: '100%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '8px',
                                    transition: 'all 0.3s ease'
                                }}
                                onMouseOver={(e) => {
                                    e.target.style.backgroundColor = '#f0f0f0';
                                }}
                                onMouseOut={(e) => {
                                    e.target.style.backgroundColor = 'transparent';
                                }}
                            >
                                📤 Share Product
                            </button>
                        </div>
                    </div>

                    {product.inventory?.quantity < 5 && product.inventory?.quantity > 0 && (
                        <div className="stock-warning">
                            Only {product.inventory.quantity} left in stock!
                        </div>
                    )}
                </div>
            </div>

            {/* Recently Viewed Section */}
            <div className="recently-viewed-section">
                <RecentlyViewed 
                    limit={6} 
                    title="You Recently Viewed" 
                    showTitle={true}
                />
            </div>
        </div>
    );
};

export default ProductDetail;
