# Payment Integration Guide

This guide explains how to connect your user functions with the payment system in your jewelry e-commerce application.

## Overview

The payment system integrates with Stripe to provide secure payment processing. It connects user authentication, order management, and payment processing in a seamless flow.

## Architecture

```
User Authentication → Order Creation → Payment Processing → Order Confirmation
```

## Components Created

### Backend Components

1. **PaymentController.js** - Handles all payment-related operations
2. **PaymentModel.js** - Database model for payment records
3. **PaymentRoutes.js** - API routes for payment endpoints
4. **Updated OrderModel.js** - Added paymentIntentId field
5. **Updated OrderController.js** - Integrated payment processing

### Frontend Components

1. **Payment.js** - React component for payment processing
2. **Payment.css** - Styling for payment component
3. **Updated Checkout.js** - Integrated payment flow

## Setup Instructions

### 1. Environment Variables

Add these to your `.env` file:

```env
# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret

# JWT Secret (if not already set)
JWT_SECRET=your_jwt_secret_key
```

### 2. Install Required Dependencies

For the frontend, install Stripe React components:

```bash
cd frontend
npm install @stripe/stripe-js @stripe/react-stripe-js
```

### 3. Stripe Account Setup

1. Create a Stripe account at https://stripe.com
2. Get your API keys from the Stripe dashboard
3. Set up webhooks for payment events

## How the Integration Works

### 1. User Authentication Flow

```javascript
// User logs in
const loginResponse = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
});

const { token, user } = await loginResponse.json();
localStorage.setItem('token', token);
```

### 2. Order Creation Flow

```javascript
// Create order from cart
const orderResponse = await fetch('/api/orders', {
    method: 'POST',
    headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
    },
    body: JSON.stringify({
        shippingAddress: { /* address details */ },
        paymentMethod: 'card',
        notes: 'Order notes'
    })
});

const orderData = await orderResponse.json();
```

### 3. Payment Processing Flow

```javascript
// Create payment intent
const paymentResponse = await fetch('/api/payments/create-payment-intent', {
    method: 'POST',
    headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
    },
    body: JSON.stringify({
        orderId: orderData.order._id,
        paymentMethod: paymentMethodId
    })
});

// Confirm payment with Stripe
const { error } = await stripe.confirmCardPayment(
    clientSecret
);
```

## API Endpoints

### Payment Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/payments/create-payment-intent` | Create payment intent | Yes |
| POST | `/api/payments/confirm-payment` | Confirm payment | Yes |
| POST | `/api/payments/create-payment-method` | Create payment method | Yes |
| GET | `/api/payments/payment-methods` | Get user payment methods | Yes |
| POST | `/api/payments/refund` | Process refund | Yes |
| POST | `/api/payments/webhook` | Stripe webhook | No |

### Order Endpoints (Updated)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/orders/payments/history` | Get user payment history |

## Frontend Usage

### 1. Using the Payment Component

```jsx
import Payment from './Components/Payment/Payment';

const CheckoutPage = () => {
    const handlePaymentComplete = (paymentData) => {
        console.log('Payment successful:', paymentData);
        // Redirect to success page
    };

    return (
        <Payment 
            orderData={orderData}
            onPaymentComplete={handlePaymentComplete}
        />
    );
};
```

### 2. Using the Checkout Component

```jsx
import Checkout from './Components/Checkout/Checkout';

const App = () => {
    return (
        <Router>
            <Route path="/checkout" component={Checkout} />
        </Router>
    );
};
```

## User-Payment Connection Points

### 1. Authentication Middleware
- All payment routes use the `auth` middleware
- User ID is extracted from JWT token
- Ensures only authenticated users can process payments

### 2. User-Order Relationship
```javascript
// In OrderController.js
const order = new Order({
    user: req.user.userId, // Connected to authenticated user
    items: orderItems,
    // ... other fields
});
```

### 3. Payment-Order Relationship
```javascript
// In PaymentController.js
const payment = new Payment({
    user: req.user.userId, // Connected to authenticated user
    order: orderId, // Connected to specific order
    paymentIntentId: paymentIntent.id,
    // ... other fields
});
```

### 4. Payment History Integration
```javascript
// Get user's payment history
const payments = await Payment.find({ user: req.user.userId })
    .populate('order', 'orderNumber total status');
```

## Security Features

1. **JWT Authentication** - All payment routes require valid tokens
2. **User Ownership Validation** - Users can only access their own orders/payments
3. **Stripe Integration** - Secure payment processing through Stripe
4. **Webhook Verification** - Stripe webhooks are verified for authenticity

## Error Handling

The system includes comprehensive error handling for:
- Authentication failures
- Payment processing errors
- Insufficient funds
- Network connectivity issues
- Invalid payment methods

## Testing

### Test Cards (Stripe Test Mode)
- Success: 4242 4242 4242 4242
- Decline: 4000 0000 0000 0002
- Requires authentication: 4000 0025 0000 3155

### Testing Flow
1. Create test user account
2. Add items to cart
3. Proceed to checkout
4. Use test card numbers
5. Verify payment success/failure

## Monitoring and Logging

- All payment operations are logged
- Failed payments are tracked in the database
- Stripe webhooks provide real-time updates
- Payment status is updated automatically

## Troubleshooting

### Common Issues

1. **"Invalid token" errors**
   - Check JWT_SECRET in environment variables
   - Verify token is being sent in Authorization header

2. **"Stripe key not found" errors**
   - Verify STRIPE_SECRET_KEY and STRIPE_PUBLISHABLE_KEY are set
   - Ensure keys are from the same Stripe account (test/live)

3. **Payment failures**
   - Check Stripe dashboard for detailed error logs
   - Verify webhook endpoints are configured correctly

4. **CORS issues**
   - Ensure frontend URL is added to CORS configuration
   - Check that API calls are going to correct endpoints

## Production Deployment

1. Replace test Stripe keys with live keys
2. Update webhook endpoints to production URLs
3. Configure proper error monitoring
4. Set up payment reconciliation processes
5. Implement proper logging and monitoring

## Support

For issues related to:
- **Stripe Integration**: Check Stripe documentation
- **Authentication**: Verify JWT configuration
- **Database**: Check MongoDB connection and models
- **Frontend**: Verify React component integration

This integration provides a complete payment solution that securely connects user authentication with payment processing, ensuring a smooth checkout experience for your jewelry e-commerce platform.
