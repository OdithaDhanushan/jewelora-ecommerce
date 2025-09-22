<button
    onClick={handleCheckout}
    className="checkout-button"
    disabled={!cart || cart.items.length === 0 || processingCheckout}
>
    <span className="checkout-icon">💳</span>
    {processingCheckout ? 'Processing...' : `Proceed to Checkout ($${calculateTotal().toFixed(2)})`}
</button>

// Added proper token validation
const token = localStorage.getItem('token');
if (!token) {
    setError('Please login to proceed with checkout');
    setLoading(false);
    return;
}

// Enhanced error handling with specific user guidance
if (cartResponse.status === 401) {
    setError('Your session has expired. Please login again.');
    localStorage.removeItem('token');
    setTimeout(() => navigate('/login'), 2000);
    return;
}

billingAddress: billingAddress || shippingAddress

console.log('Creating order for user:', req.user.userId);
console.log('Cart found with', cart.items.length, 'items');
console.log('Order totals - Subtotal:', subtotal, 'Tax:', tax, 'Total:', total);

if (error.name === 'ValidationError') {
    errorMessage = `Validation error: ${error.message}`;
} else if (error.name === 'CastError') {
    errorMessage = `Invalid data format: ${error.message}`;
}
