const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY || 'sk_test_your_stripe_secret_key');
const Order = require('../Models/OrderModel');
const User = require('../Models/UserModel');

// Create Payment Intent
const createPaymentIntent = async (req, res) => {
    try {
        const { orderId, paymentMethod, savePaymentMethod, userInfo } = req.body;

        // Validate order exists and belongs to user
        const order = await Order.findOne({ 
            _id: orderId, 
            user: req.user.userId 
        }).populate('items.product');

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        if (order.paymentStatus === 'paid') {
            return res.status(400).json({
                success: false,
                message: 'Order already paid'
            });
        }

        // Get user details for Stripe customer
        const user = await User.findById(req.user.userId);

        // Create or retrieve Stripe customer
        let customer;
        try {
            const existingCustomers = await stripe.customers.list({
                email: user.email,
                limit: 1
            });

            if (existingCustomers.data.length > 0) {
                customer = existingCustomers.data[0];
            } else {
                customer = await stripe.customers.create({
                    email: user.email,
                    name: `${user.firstName} ${user.lastName}`,
                    metadata: {
                        userId: user._id.toString()
                    }
                });
            }
        } catch (stripeError) {
            console.error('Stripe customer creation error:', stripeError);
            return res.status(500).json({
                success: false,
                message: 'Failed to create customer'
            });
        }

        // Create payment intent
        const paymentIntentData = {
            amount: Math.round(order.total * 100), // Convert to cents
            currency: 'usd',
            customer: customer.id,
            payment_method: paymentMethod,
            confirmation_method: 'manual',
            confirm: true,
            metadata: {
                orderId: order._id.toString(),
                userId: user._id.toString(),
                userName: `${user.firstName} ${user.lastName}`,
                userEmail: user.email
            }
        };

        // Add shipping information if available
        if (order.shippingAddress) {
            paymentIntentData.shipping = {
                name: `${user.firstName} ${user.lastName}`,
                address: {
                    line1: order.shippingAddress.street,
                    city: order.shippingAddress.city,
                    state: order.shippingAddress.state,
                    postal_code: order.shippingAddress.zipCode,
                    country: order.shippingAddress.country || 'US'
                }
            };
        }

        // Save payment method for future use if requested
        if (savePaymentMethod) {
            paymentIntentData.setup_future_usage = 'off_session';
        }

        const paymentIntent = await stripe.paymentIntents.create(paymentIntentData);

        // Update order with payment intent ID
        order.paymentIntentId = paymentIntent.id;
        await order.save();

        res.json({
            success: true,
            data: {
                paymentIntent,
                orderId: order._id
            }
        });

    } catch (error) {
        console.error('Create payment intent error:', error);
        res.status(500).json({
            success: false,
            message: 'Payment processing failed'
        });
    }
};

// Confirm Payment
const confirmPayment = async (req, res) => {
    try {
        const { paymentIntentId } = req.body;

        const paymentIntent = await stripe.paymentIntents.confirm(paymentIntentId);

        if (paymentIntent.status === 'succeeded') {
            // Find and update order
            const order = await Order.findOne({ paymentIntentId });
            if (order) {
                order.paymentStatus = 'paid';
                order.status = 'confirmed';
                await order.save();
            }

            res.json({
                success: true,
                message: 'Payment confirmed successfully',
                data: { paymentIntent }
            });
        } else {
            res.status(400).json({
                success: false,
                message: 'Payment not successful',
                data: { paymentIntent }
            });
        }

    } catch (error) {
        console.error('Confirm payment error:', error);
        res.status(500).json({
            success: false,
            message: 'Payment confirmation failed'
        });
    }
};

// Create Payment Method
const createPaymentMethod = async (req, res) => {
    try {
        const { type, card, billing_details } = req.body;

        const paymentMethod = await stripe.paymentMethods.create({
            type: type || 'card',
            card,
            billing_details: billing_details || {}
        });

        res.json({
            success: true,
            data: { paymentMethod }
        });

    } catch (error) {
        console.error('Create payment method error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create payment method'
        });
    }
};

// Get Payment Methods for User
const getUserPaymentMethods = async (req, res) => {
    try {
        const user = await User.findById(req.user.userId);

        const customers = await stripe.customers.list({
            email: user.email,
            limit: 1
        });

        if (customers.data.length === 0) {
            return res.json({
                success: true,
                data: { paymentMethods: [] }
            });
        }

        const paymentMethods = await stripe.paymentMethods.list({
            customer: customers.data[0].id,
            type: 'card'
        });

        res.json({
            success: true,
            data: { paymentMethods: paymentMethods.data }
        });

    } catch (error) {
        console.error('Get payment methods error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve payment methods'
        });
    }
};

// Process Refund
const processRefund = async (req, res) => {
    try {
        const { orderId, amount, reason } = req.body;

        const order = await Order.findOne({ 
            _id: orderId, 
            user: req.user.userId 
        });

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        if (order.paymentStatus !== 'paid') {
            return res.status(400).json({
                success: false,
                message: 'Order is not paid'
            });
        }

        // Create refund
        const refund = await stripe.refunds.create({
            payment_intent: order.paymentIntentId,
            amount: amount ? Math.round(amount * 100) : undefined, // Full refund if no amount specified
            reason: reason || 'requested_by_customer',
            metadata: {
                orderId: order._id.toString(),
                userId: req.user.userId.toString()
            }
        });

        // Update order status
        order.paymentStatus = 'refunded';
        order.refundRequest = {
            requested: true,
            reason: reason || 'Customer requested refund',
            status: 'approved',
            requestedAt: new Date(),
            refundId: refund.id,
            amount: refund.amount / 100
        };
        await order.save();

        res.json({
            success: true,
            message: 'Refund processed successfully',
            data: { refund }
        });

    } catch (error) {
        console.error('Process refund error:', error);
        res.status(500).json({
            success: false,
            message: 'Refund processing failed'
        });
    }
};

// Webhook Handler for Stripe Events
const handleWebhook = async (req, res) => {
    const sig = req.headers['stripe-signature'];
    let event;

    try {
        event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
    } catch (err) {
        console.error('Webhook signature verification failed:', err.message);
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    try {
        switch (event.type) {
            case 'payment_intent.succeeded':
                const paymentIntent = event.data.object;
                await handlePaymentSuccess(paymentIntent);
                break;
            
            case 'payment_intent.payment_failed':
                const failedPayment = event.data.object;
                await handlePaymentFailure(failedPayment);
                break;
            
            default:
                console.log(`Unhandled event type ${event.type}`);
        }

        res.json({ received: true });
    } catch (error) {
        console.error('Webhook handler error:', error);
        res.status(500).json({ error: 'Webhook handler failed' });
    }
};

// Helper function to handle successful payments
const handlePaymentSuccess = async (paymentIntent) => {
    try {
        const order = await Order.findOne({ paymentIntentId: paymentIntent.id });
        if (order) {
            order.paymentStatus = 'paid';
            order.status = 'confirmed';
            await order.save();
        }
    } catch (error) {
        console.error('Handle payment success error:', error);
    }
};

// Helper function to handle failed payments
const handlePaymentFailure = async (paymentIntent) => {
    try {
        const order = await Order.findOne({ paymentIntentId: paymentIntent.id });
        if (order) {
            order.paymentStatus = 'failed';
            await order.save();
        }
    } catch (error) {
        console.error('Handle payment failure error:', error);
    }
};

// Get user payment history
const getPaymentHistory = async (req, res) => {
    try {
        const { page = 1, limit = 10 } = req.query;
        const userId = req.user.userId;

        // Get orders with payment information
        const orders = await Order.find({ 
            user: userId,
            paymentStatus: 'paid'
        })
        .populate('items.product', 'name price images')
        .sort({ createdAt: -1 })
        .limit(limit * 1)
        .skip((page - 1) * limit);

        const total = await Order.countDocuments({ 
            user: userId,
            paymentStatus: 'paid'
        });

        res.json({
            success: true,
            data: {
                payments: orders,
                pagination: {
                    currentPage: parseInt(page),
                    totalPages: Math.ceil(total / limit),
                    totalPayments: total,
                    hasNext: page < Math.ceil(total / limit),
                    hasPrev: page > 1
                }
            }
        });

    } catch (error) {
        console.error('Get payment history error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch payment history'
        });
    }
};

// Get saved payment methods
const getSavedPaymentMethods = async (req, res) => {
    try {
        const user = await User.findById(req.user.userId);
        
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Get Stripe customer
        const customers = await stripe.customers.list({
            email: user.email,
            limit: 1
        });

        if (customers.data.length === 0) {
            return res.json({
                success: true,
                data: { paymentMethods: [] }
            });
        }

        const customer = customers.data[0];
        
        // Get payment methods
        const paymentMethods = await stripe.paymentMethods.list({
            customer: customer.id,
            type: 'card'
        });

        res.json({
            success: true,
            data: {
                paymentMethods: paymentMethods.data.map(pm => ({
                    id: pm.id,
                    brand: pm.card.brand,
                    last4: pm.card.last4,
                    expMonth: pm.card.exp_month,
                    expYear: pm.card.exp_year
                }))
            }
        });

    } catch (error) {
        console.error('Get saved payment methods error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch payment methods'
        });
    }
};

// Delete saved payment method
const deletePaymentMethod = async (req, res) => {
    try {
        const { paymentMethodId } = req.params;
        
        await stripe.paymentMethods.detach(paymentMethodId);
        
        res.json({
            success: true,
            message: 'Payment method removed successfully'
        });

    } catch (error) {
        console.error('Delete payment method error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to remove payment method'
        });
    }
};

module.exports = {
    createPaymentIntent,
    confirmPayment,
    createPaymentMethod,
    getUserPaymentMethods,
    processRefund,
    handleWebhook,
    getPaymentHistory,
    getSavedPaymentMethods,
    deletePaymentMethod
};
