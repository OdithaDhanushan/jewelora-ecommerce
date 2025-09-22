import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useCart } from '../../Context/CartContext';
import ShopButton from '../Common/ShopButton';
import RecentlyViewed from '../Products/RecentlyViewed';
import './Cart.css';

const Cart = () => {
    const [updating, setUpdating] = useState({});
    const [couponCode, setCouponCode] = useState('');
    const [applyingCoupon, setApplyingCoupon] = useState(false);
    const [processingCheckout, setProcessingCheckout] = useState(false);
    const navigate = useNavigate();
    const { cart, loading, fetchCart, updateCartItem, removeFromCart, refreshCart } = useCart();

    const token = localStorage.getItem('token');

    useEffect(() => {
        if (!token) {
            navigate('/login');
            return;
        }
        // Only refresh if cart is not already loaded
        if (!cart) {
            refreshCart();
        }
    }, [token, navigate, refreshCart, cart]);

    const handleUpdateQuantity = async (itemId, newQuantity) => {
        if (newQuantity < 1) return;

        setUpdating(prev => ({ ...prev, [itemId]: true }));
        
        try {
            await updateCartItem(itemId, newQuantity);
            toast.success('Cart updated');
        } catch (error) {
            console.error('Error updating cart:', error);
            toast.error(error.response?.data?.message || 'Failed to update cart');
        } finally {
            setUpdating(prev => ({ ...prev, [itemId]: false }));
        }
    };

    const handleRemoveItem = async (itemId) => {
        setUpdating(prev => ({ ...prev, [itemId]: true }));
        
        try {
            await removeFromCart(itemId);
            toast.success('Item removed from cart');
        } catch (error) {
            console.error('Error removing item:', error);
            toast.error(error.response?.data?.message || 'Failed to remove item');
        } finally {
            setUpdating(prev => ({ ...prev, [itemId]: false }));
        }
    };

    const applyCoupon = async () => {
        if (!couponCode.trim()) {
            toast.error('Please enter a coupon code');
            return;
        }

        setApplyingCoupon(true);
        try {
            const response = await axios.post(
                'http://localhost:3000/api/cart/coupon',
                { couponCode },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (response.data.success) {
                await fetchCart();
                toast.success('Coupon applied successfully');
                setCouponCode('');
            }
        } catch (error) {
            console.error('Error applying coupon:', error);
            toast.error(error.response?.data?.message || 'Failed to apply coupon');
        } finally {
            setApplyingCoupon(false);
        }
    };

    const removeCoupon = async () => {
        try {
            const response = await axios.delete(
                'http://localhost:3000/api/cart/coupon',
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (response.data.success) {
                await fetchCart();
                toast.success('Coupon removed');
            }
        } catch (error) {
            console.error('Error removing coupon:', error);
            toast.error('Failed to remove coupon');
        }
    };

    const calculateSubtotal = () => {
        if (!cart || !cart.items) return 0;
        return cart.items.reduce((total, item) => total + (item.price * item.quantity), 0);
    };

    const calculateDiscount = () => {
        if (!cart?.appliedCoupon) return 0;
        const subtotal = calculateSubtotal();
        
        if (cart.appliedCoupon.discountType === 'percentage') {
            return (subtotal * cart.appliedCoupon.discount) / 100;
        } else {
            return cart.appliedCoupon.discount;
        }
    };

    const calculateTotal = () => {
        return calculateSubtotal() - calculateDiscount();
    };

    const handleCheckout = async () => {
        setProcessingCheckout(true);
        
        try {
            // First refresh cart to get latest state
            await refreshCart();
            
            // Wait a moment for state to update
            await new Promise(resolve => setTimeout(resolve, 100));
            
            // Validate cart after refresh
            if (!cart || !cart.items || cart.items.length === 0) {
                toast.error('Your cart is empty. Please add items to your cart before checkout.');
                setProcessingCheckout(false);
                return;
            }

            // Check if any items are out of stock
            const outOfStockItems = cart.items.filter(item => 
                (item.product.inventory?.quantity || item.product.stock || 0) <= 0
            );

            if (outOfStockItems.length > 0) {
                toast.error('Some items in your cart are out of stock. Please remove them before checkout.');
                setProcessingCheckout(false);
                return;
            }

            // Check if any items exceed available quantity
            const invalidQuantityItems = cart.items.filter(item => 
                item.quantity > (item.product.inventory?.quantity || item.product.stock || 0)
            );

            if (invalidQuantityItems.length > 0) {
                toast.error('Some items exceed available quantity. Please adjust quantities.');
                setProcessingCheckout(false);
                return;
            }

            // Add a small delay for better UX
            await new Promise(resolve => setTimeout(resolve, 500));
            
            // Proceed to checkout
            navigate('/checkout');
            toast.success('Proceeding to checkout...');
        } catch (error) {
            console.error('Checkout error:', error);
            toast.error('Failed to proceed to checkout. Please try again.');
        } finally {
            setProcessingCheckout(false);
        }
    };

    if (loading) {
        return (
            <div className="cart-container">
                <div className="loading">
                    <div className="loading-spinner"></div>
                    <p>Loading cart...</p>
                </div>
            </div>
        );
    }

    if (!cart || cart.items.length === 0) {
        return (
            <div className="cart-container">
                <div className="empty-cart">
                    <h1>Your Cart is Empty</h1>
                    <p>Looks like you haven't added any items to your cart yet.</p>
                    <ShopButton 
                        variant="primary" 
                        size="medium" 
                        to="/products"
                        icon="🛍️"
                    >
                        Continue Shopping
                    </ShopButton>
                </div>
            </div>
        );
    }

    return (
        <div className="cart-container">
            <div className="cart-header">
                <h1>Shopping Cart</h1>
                <p>{cart.items.length} {cart.items.length === 1 ? 'item' : 'items'} in your cart</p>
            </div>

            <div className="cart-layout">
                <div className="cart-items">
                    {cart.items.map((item) => (
                        <div key={item._id} className="cart-item">
                            <div className="item-image">
                                <img 
                                    src={item.product.images[0] || '/placeholder-image.jpg'} 
                                    alt={item.product.name}
                                    onError={(e) => {
                                        e.target.src = '/placeholder-image.jpg';
                                    }}
                                />
                            </div>

                            <div className="item-details">
                                <Link to={`/products/${item.product._id}`} className="item-name">
                                    {item.product.name}
                                </Link>
                                
                                {item.customization && Object.keys(item.customization).length > 0 && (
                                    <div className="item-customization">
                                        {item.customization.material && (
                                            <span>Material: {item.customization.material}</span>
                                        )}
                                        {item.customization.gemstone && (
                                            <span>Gemstone: {item.customization.gemstone}</span>
                                        )}
                                        {item.customization.size && (
                                            <span>Size: {item.customization.size}</span>
                                        )}
                                        {item.customization.engraving && (
                                            <span>Engraving: "{item.customization.engraving}"</span>
                                        )}
                                    </div>
                                )}

                                <div className="item-price">
                                    ${item.price}
                                </div>

                                <div className="item-stock">
                                    {(item.product.inventory?.quantity || item.product.stock || 0) > 0 ? (
                                        <span className="in-stock">In Stock</span>
                                    ) : (
                                        <span className="out-of-stock">Out of Stock</span>
                                    )}
                                </div>
                            </div>

                            <div className="item-quantity">
                                <label>Quantity:</label>
                                <div className="quantity-controls">
                                    <button
                                        onClick={() => handleUpdateQuantity(item._id, item.quantity - 1)}
                                        disabled={item.quantity <= 1 || updating[item._id]}
                                        className="quantity-btn"
                                    >
                                        -
                                    </button>
                                    <span className="quantity-value">{item.quantity}</span>
                                    <button
                                        onClick={() => handleUpdateQuantity(item._id, item.quantity + 1)}
                                        disabled={item.quantity >= (item.product.inventory?.quantity || item.product.stock || 0) || updating[item._id]}
                                        className="quantity-btn"
                                    >
                                        +
                                    </button>
                                </div>
                            </div>

                            <div className="item-total">
                                <div className="total-price">
                                    ${(item.price * item.quantity).toFixed(2)}
                                </div>
                                <button
                                    onClick={() => handleRemoveItem(item._id)}
                                    disabled={updating[item._id]}
                                    className="remove-btn"
                                >
                                    {updating[item._id] ? 'Removing...' : 'Remove'}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="cart-summary">
                    <h3>Order Summary</h3>
                    
                    <div className="summary-line">
                        <span>Subtotal:</span>
                        <span>${calculateSubtotal().toFixed(2)}</span>
                    </div>

                    {cart.appliedCoupon && (
                        <div className="summary-line discount">
                            <span>
                                Coupon ({cart.appliedCoupon.code})
                                <button onClick={removeCoupon} className="remove-coupon">✕</button>
                            </span>
                            <span>-${calculateDiscount().toFixed(2)}</span>
                        </div>
                    )}

                    <div className="coupon-section">
                        <div className="coupon-input">
                            <input
                                type="text"
                                placeholder="Enter coupon code"
                                value={couponCode}
                                onChange={(e) => setCouponCode(e.target.value)}
                                disabled={applyingCoupon || cart.appliedCoupon}
                            />
                            <button
                                onClick={applyCoupon}
                                disabled={applyingCoupon || cart.appliedCoupon || !couponCode.trim()}
                                className="apply-coupon-btn"
                            >
                                {applyingCoupon ? 'Applying...' : 'Apply'}
                            </button>
                        </div>
                    </div>

                    <div className="summary-line total">
                        <span>Total:</span>
                        <span>${calculateTotal().toFixed(2)}</span>
                    </div>

                    <div className="cart-actions">
                        <button
                            onClick={handleCheckout}
                            className="checkout-button"
                            disabled={!cart || cart.items.length === 0 || processingCheckout}
                        >
                            <span className="checkout-icon">💳</span>
                            {processingCheckout ? 'Processing...' : `Proceed to Checkout (${calculateTotal().toFixed(2)})`}
                        </button>
                        
                        <ShopButton
                            variant="secondary"
                            size="medium"
                            to="/products"
                            icon="🛍️"
                        >
                            Continue Shopping
                        </ShopButton>
                    </div>
                </div>
            </div>

            {/* Recently Viewed Section for Cross-selling */}
            <div className="recently-viewed-section">
                <RecentlyViewed 
                    limit={8} 
                    title="You might also like" 
                    showTitle={true}
                />
            </div>
        </div>
    );
};

export default Cart;
