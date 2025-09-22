import React, { useState, useEffect } from 'react';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useCart } from '../../Context/CartContext';
import './Payment.css';

// Load Stripe (you'll need to add your publishable key)
const stripePromise = loadStripe(process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY || 'pk_test_your_stripe_publishable_key');

const PaymentForm = ({ orderId, amount, onPaymentSuccess, onPaymentError, userInfo }) => {
    const stripe = useStripe();
    const elements = useElements();
    const navigate = useNavigate();
    const { refreshCart } = useCart();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(false);
    const [savePaymentMethod, setSavePaymentMethod] = useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();
        
        if (!stripe || !elements) {
            return;
        }

        setLoading(true);
        setError(null);

        try {
            // Get payment method
            const { error: paymentMethodError, paymentMethod } = await stripe.createPaymentMethod({
                type: 'card',
                card: elements.getElement(CardElement),
            });

            if (paymentMethodError) {
                setError(paymentMethodError.message);
                setLoading(false);
                return;
            }

            // Create payment intent with user information
            const response = await fetch('http://localhost:3000/api/payments/create-payment-intent', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify({
                    orderId: orderId,
                    paymentMethod: paymentMethod.id,
                    savePaymentMethod: savePaymentMethod,
                    userInfo: userInfo
                })
            });

            const result = await response.json();

            if (!result.success) {
                throw new Error(result.message);
            }

            // Confirm payment
            const { error: confirmError } = await stripe.confirmCardPayment(
                result.data.paymentIntent.client_secret
            );

            if (confirmError) {
                setError(confirmError.message);
                onPaymentError(confirmError.message);
            } else {
                setSuccess(true);
                toast.success('Payment successful!');
                
                // Create order record and handle post-payment tasks
                await handlePaymentSuccess(result.data);
                
                // Call success callback
                onPaymentSuccess(result.data);
                
                // Navigate to order confirmation page
                setTimeout(() => {
                    navigate(`/order-confirmation/${orderId}`);
                }, 2000);
            }
        } catch (err) {
            setError(err.message);
            onPaymentError(err.message);
            toast.error('Payment failed: ' + err.message);
            onPaymentError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handlePaymentSuccess = async (paymentData) => {
        try {
            // Step 1: Update order with payment information
            const orderResponse = await axios.post(
                'http://localhost:3000/api/orders/create-from-payment',
                {
                    paymentIntentId: paymentData.paymentIntent.id,
                    orderId: orderId,
                    paymentData: paymentData
                },
                {
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                    }
                }
            );
            
            if (orderResponse.data.success) {
                console.log('Order updated successfully:', orderResponse.data.data);
                
                // Step 2: Clear the cart
                await clearCart();
                
                // Step 3: Send order confirmation email (optional)
                await sendOrderConfirmationEmail(orderResponse.data.data.order);
                
                return orderResponse.data.data.order;
            }
        } catch (error) {
            console.error('Error handling payment success:', error);
            toast.error('Order processing failed, but payment was successful. Please contact support.');
        }
    };

    const clearCart = async () => {
        try {
            await axios.delete('http://localhost:3000/api/cart/clear', {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });
            console.log('Cart cleared successfully');
            // Refresh cart context to update UI
            await refreshCart();
        } catch (error) {
            console.error('Error clearing cart:', error);
            // Don't show error to user as payment was successful
        }
    };

    const sendOrderConfirmationEmail = async (order) => {
        try {
            // Send order confirmation email
            await axios.post(`http://localhost:3000/api/notifications/order-confirmation/${order._id}`, {
                email: userInfo?.email
            }, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });
            
            console.log('Order confirmation email sent for order:', order.orderNumber);
        } catch (error) {
            console.error('Error sending confirmation email:', error);
            // Don't show error to user as this is not critical
        }
    };

    const cardElementOptions = {
        style: {
            base: {
                fontSize: '16px',
                color: '#424770',
                '::placeholder': {
                    color: '#aab7c4',
                },
            },
            invalid: {
                color: '#9e2146',
            },
        },
    };

    if (success) {
        return (
            <div className="payment-success">
                <div className="success-icon">✓</div>
                <h3>Payment Successful!</h3>
                <p>Your order has been processed successfully.</p>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} className="payment-form">
            {userInfo && (
                <div className="user-info">
                    <h3>Billing Information</h3>
                    <div className="user-details">
                        <p><strong>Name:</strong> {userInfo.firstName} {userInfo.lastName}</p>
                        <p><strong>Email:</strong> {userInfo.email}</p>
                    </div>
                </div>
            )}

            <div className="payment-section">
                <h3>Payment Information</h3>
                <div className="card-element-container">
                    <CardElement options={cardElementOptions} />
                </div>
                
                <div className="save-payment-method">
                    <label>
                        <input
                            type="checkbox"
                            checked={savePaymentMethod}
                            onChange={(e) => setSavePaymentMethod(e.target.checked)}
                        />
                        Save payment method for future purchases
                    </label>
                </div>
                
                {error && <div className="error-message">{error}</div>}
            </div>

            <div className="payment-summary">
                <h3>Order Summary</h3>
                <div className="summary-row">
                    <span>Amount:</span>
                    <span>${amount.toFixed(2)}</span>
                </div>
            </div>

            <button 
                type="submit" 
                disabled={!stripe || loading}
                className="pay-button"
            >
                {loading ? 'Processing...' : `Pay $${amount.toFixed(2)}`}
            </button>
        </form>
    );
};

const Payment = ({ orderData, onPaymentComplete }) => {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [userInfo, setUserInfo] = useState(null);

    useEffect(() => {
        fetchUserInfo();
        if (orderData) {
            setLoading(false);
        }
    }, [orderData]);

    const fetchUserInfo = async () => {
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                setError('Please login to continue with payment');
                return;
            }

            const response = await axios.get('http://localhost:3000/api/auth/profile', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.data.success) {
                setUserInfo(response.data.data.user);
            }
        } catch (error) {
            console.error('Error fetching user info:', error);
            setError('Failed to load user information');
        }
    };

    const handlePaymentSuccess = (paymentData) => {
        console.log('Payment successful:', paymentData);
        onPaymentComplete(paymentData);
    };

    const handlePaymentError = (errorMessage) => {
        console.error('Payment error:', errorMessage);
        setError(errorMessage);
    };

    if (loading) {
        return (
            <div className="payment-container">
                <div className="loading">Loading payment form...</div>
            </div>
        );
    }

    if (!orderData) {
        return (
            <div className="payment-container">
                <div className="error">No order data available</div>
            </div>
        );
    }

    return (
        <div className="payment-container">
            <div className="payment-header">
                <h2>Complete Your Payment</h2>
                <p>Order #{orderData.orderNumber}</p>
            </div>

            <Elements stripe={stripePromise}>
                <PaymentForm
                    orderId={orderData._id}
                    amount={orderData.totalAmount || orderData.total}
                    onPaymentSuccess={handlePaymentSuccess}
                    onPaymentError={handlePaymentError}
                    userInfo={userInfo}
                />
            </Elements>

            {error && (
                <div className="payment-error">
                    <p>Payment failed: {error}</p>
                </div>
            )}
        </div>
    );
};

export default Payment;
