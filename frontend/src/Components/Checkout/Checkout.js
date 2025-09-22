import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Payment from '../Payment/Payment';
import './Checkout.css';

const Checkout = () => {
    // Enhanced checkout component with improved error handling
    const [orderData, setOrderData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [step, setStep] = useState('checkout'); // 'checkout', 'payment', 'complete'
    const navigate = useNavigate();

    const createOrderFromCart = useCallback(async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('token');
            
            // Token should already be verified by useEffect, but double-check
            if (!token) {
                setError('Please login to proceed with checkout');
                return;
            }

            // First get cart data
            const cartResponse = await fetch('http://localhost:3000/api/cart', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (cartResponse.status === 401) {
                setError('Your session has expired. Please login again.');
                localStorage.removeItem('token');
                setTimeout(() => navigate('/login'), 2000);
                return;
            }

            if (!cartResponse.ok) {
                const errorText = await cartResponse.text();
                console.log('Cart response error:', cartResponse.status, errorText);
                throw new Error('Failed to fetch cart');
            }

            const cartData = await cartResponse.json();
            console.log('Cart data received:', cartData);
            
            if (!cartData.success || !cartData.data.cart.items.length) {
                setError('Your cart is empty');
                return;
            }

            console.log('Cart has', cartData.data.cart.items.length, 'items');
            console.log('Cart items:', cartData.data.cart.items);

            // Create order from cart
            const orderResponse = await fetch('http://localhost:3000/api/orders', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    shippingAddress: {
                        type: 'home',
                        street: '123 Main St',
                        city: 'New York',
                        state: 'NY', 
                        zipCode: '10001',
                        country: 'US'
                    },
                    paymentMethod: 'card'
                })
            });

            if (orderResponse.status === 401) {
                setError('Your session has expired. Please login again.');
                localStorage.removeItem('token');
                setTimeout(() => navigate('/login'), 2000);
                return;
            }

            if (!orderResponse.ok) {
                const errorText = await orderResponse.text();
                console.log('Order response error:', orderResponse.status, errorText);
                
                // Try to parse the error as JSON to get more details
                try {
                    const errorData = JSON.parse(errorText);
                    if (errorData.message) {
                        throw new Error(`Order creation failed: ${errorData.message}`);
                    }
                } catch (parseError) {
                    // If we can't parse as JSON, use the raw text
                    console.log('Could not parse error response as JSON:', parseError);
                }
                
                throw new Error(`Failed to create order (Status: ${orderResponse.status})`);
            }

            const orderResult = await orderResponse.json();
            console.log('Order creation result:', orderResult);

            if (!orderResult.success) {
                throw new Error(orderResult.message || 'Failed to create order');
            }

            // Ensure order data has the expected structure
            const order = orderResult.data.order;
            console.log('Order data:', order);
            
            setOrderData(order);
            setStep('payment');
        } catch (err) {
            console.error('Checkout error:', err);
            console.log('Error message:', err.message);
            console.log('Error type:', typeof err);
            setError(err.message || 'An error occurred during checkout');
        } finally {
            setLoading(false);
        }
    }, [navigate]);

    useEffect(() => {
        // Check authentication first
        const token = localStorage.getItem('token');
        if (!token) {
            setError('Please login to proceed with checkout');
            setLoading(false);
            return;
        }
        
        // Only call createOrderFromCart if we have a token
        createOrderFromCart();
    }, [createOrderFromCart]);

    const handlePaymentComplete = (paymentData) => {
        console.log('Payment completed:', paymentData);
        // Don't set step to complete here as we'll redirect to order confirmation
        // The Payment component will handle the redirect
    };

    const renderCheckoutStep = () => {
        switch (step) {
            case 'checkout':
                return (
                    <div className="checkout-step">
                        <h2>Review Your Order</h2>
                        <p>Preparing your order...</p>
                    </div>
                );
            
            case 'payment':
                return (
                    <div className="payment-step">
                        <Payment 
                            orderData={orderData} 
                            onPaymentComplete={handlePaymentComplete}
                        />
                    </div>
                );
            
            case 'complete':
                return (
                    <div className="complete-step">
                        <div className="success-message">
                            <h2>Order Complete!</h2>
                            <p>Thank you for your purchase. Your order has been confirmed.</p>
                            <div className="order-details">
                                <p><strong>Order Number:</strong> {orderData?.orderNumber}</p>
                                <p><strong>Total:</strong> ${(orderData?.totalAmount || orderData?.total || 0).toFixed(2)}</p>
                            </div>
                        </div>
                    </div>
                );
            
            default:
                return null;
        }
    };

    if (loading) {
        return (
            <div className="checkout-container">
                <div className="loading">
                    <h2>Processing your order...</h2>
                    <div className="spinner"></div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="checkout-container">
                <div className="error">
                    <h2>Checkout Error</h2>
                    <p>{error}</p>
                    <div className="error-actions">
                        {error.includes('login') ? (
                            <button onClick={() => navigate('/login')} className="login-btn">
                                Go to Login
                            </button>
                        ) : (
                            <button onClick={() => navigate('/cart')} className="return-btn">
                                Return to Cart
                            </button>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="checkout-container">
            <div className="checkout-header">
                <h1>Checkout</h1>
                <div className="progress-steps">
                    <div className={`step ${step === 'checkout' ? 'active' : ''}`}>
                        <span>1</span>
                        <label>Review</label>
                    </div>
                    <div className={`step ${step === 'payment' ? 'active' : ''}`}>
                        <span>2</span>
                        <label>Payment</label>
                    </div>
                    <div className={`step ${step === 'complete' ? 'active' : ''}`}>
                        <span>3</span>
                        <label>Complete</label>
                    </div>
                </div>
            </div>
            
            {renderCheckoutStep()}
        </div>
    );
};

export default Checkout;
