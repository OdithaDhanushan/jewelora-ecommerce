const Order = require('../Models/OrderModel');
const User = require('../Models/UserModel');
const Product = require('../Models/ProductModel');
const nodemailer = require('nodemailer');

// Initialize Twilio for SMS notifications (only if credentials are provided)
let twilioClient = null;
if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
    const twilio = require('twilio');
    twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
}

// Email transporter setup (only if credentials are provided)
let transporter = null;
if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        }
    });
}

// Order Status Management
const updateOrderStatus = async (req, res) => {
    try {
        const { orderId } = req.params;
        const { status, reason, notes, deliveryPerson } = req.body;
        const userId = req.user.userId;

        const order = await Order.findById(orderId);
        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        // Validate status transition
        const validTransitions = {
            'pending': ['processing', 'cancelled'],
            'processing': ['shipped', 'cancelled'],
            'shipped': ['out_for_delivery', 'delivered', 'returned'],
            'out_for_delivery': ['delivered', 'returned'],
            'delivered': ['returned'],
            'returned': ['processing'],
            'cancelled': []
        };

        if (!validTransitions[order.status].includes(status)) {
            return res.status(400).json({
                success: false,
                message: `Invalid status transition from ${order.status} to ${status}`
            });
        }

        // Update order status
        const oldStatus = order.status;
        order.status = status;

        // Add to status history
        order.statusHistory.push({
            status,
            changedAt: new Date(),
            changedBy: userId,
            reason,
            notes
        });

        // Update tracking info if delivery person is assigned
        if (deliveryPerson && (status === 'shipped' || status === 'out_for_delivery')) {
            order.trackingInfo.deliveryPerson = deliveryPerson;
        }

        await order.save();

        // Send notifications
        await sendStatusUpdateNotification(order, oldStatus, status);

        res.json({
            success: true,
            message: 'Order status updated successfully',
            data: { order }
        });
    } catch (error) {
        console.error('Update order status error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

// Real-Time Tracking
const updateTrackingLocation = async (req, res) => {
    try {
        const { orderId } = req.params;
        const { latitude, longitude, address, city, state, country } = req.body;

        const order = await Order.findById(orderId);
        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        // Update current location
        order.trackingInfo.currentLocation = {
            latitude,
            longitude,
            address,
            city,
            state,
            country,
            lastUpdated: new Date()
        };

        // Add to tracking history
        order.trackingInfo.trackingHistory.push({
            status: order.status,
            location: address,
            timestamp: new Date(),
            description: `Package location updated`,
            coordinates: { latitude, longitude }
        });

        await order.save();

        res.json({
            success: true,
            message: 'Tracking location updated',
            data: { 
                currentLocation: order.trackingInfo.currentLocation,
                status: order.status
            }
        });
    } catch (error) {
        console.error('Update tracking location error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

// Get Order Tracking Info
const getOrderTracking = async (req, res) => {
    try {
        const { orderId } = req.params;
        const userId = req.user.userId;

        const order = await Order.findOne({ 
            _id: orderId, 
            user: userId 
        }).populate('user', 'firstName lastName email phone');

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        res.json({
            success: true,
            data: {
                order: {
                    orderNumber: order.orderNumber,
                    status: order.status,
                    trackingInfo: order.trackingInfo,
                    statusHistory: order.statusHistory,
                    estimatedDelivery: order.trackingInfo.estimatedDelivery,
                    items: order.items
                }
            }
        });
    } catch (error) {
        console.error('Get order tracking error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

// Generate Invoice
const generateInvoice = async (req, res) => {
    try {
        const { orderId } = req.params;
        
        const order = await Order.findById(orderId).populate('user items.product');
        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        // Generate invoice number
        const invoiceNumber = `INV-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
        
        // Update order with invoice info
        order.invoice = {
            invoiceNumber,
            generatedAt: new Date(),
            status: 'generated'
        };

        await order.save();

        // TODO: Generate PDF invoice (implement PDF generation library)
        const invoiceData = {
            invoiceNumber,
            orderNumber: order.orderNumber,
            customer: {
                name: `${order.user.firstName} ${order.user.lastName}`,
                email: order.user.email,
                phone: order.user.phone
            },
            items: order.items,
            subtotal: order.subtotal,
            tax: order.tax,
            shipping: order.shipping,
            discount: order.discount,
            total: order.total,
            generatedAt: new Date()
        };

        res.json({
            success: true,
            message: 'Invoice generated successfully',
            data: { invoice: invoiceData }
        });
    } catch (error) {
        console.error('Generate invoice error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

// Upload Proof of Delivery
const uploadProofOfDelivery = async (req, res) => {
    try {
        const { orderId } = req.params;
        const { signature, photo, deliveredBy, recipientName, recipientId, notes } = req.body;

        const order = await Order.findById(orderId);
        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        // Update proof of delivery
        order.proofOfDelivery = {
            signature,
            photo,
            deliveredAt: new Date(),
            deliveredBy,
            recipientName,
            recipientId,
            notes
        };

        // Update order status to delivered
        order.status = 'delivered';
        order.trackingInfo.actualDelivery = new Date();

        // Add to status history
        order.statusHistory.push({
            status: 'delivered',
            changedAt: new Date(),
            changedBy: 'delivery_system',
            reason: 'Proof of delivery uploaded',
            notes: `Delivered by ${deliveredBy} to ${recipientName}`
        });

        await order.save();

        // Send delivery confirmation notification
        await sendDeliveryConfirmationNotification(order);

        res.json({
            success: true,
            message: 'Proof of delivery uploaded successfully',
            data: { order }
        });
    } catch (error) {
        console.error('Upload proof of delivery error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

// Get All Orders for Admin
const getAllOrders = async (req, res) => {
    try {
        const { status, page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
        
        const filter = {};
        if (status) {
            filter.status = status;
        }

        const orders = await Order.find(filter)
            .populate('user', 'firstName lastName email phone')
            .populate('items.product', 'name images price')
            .sort({ [sortBy]: sortOrder === 'desc' ? -1 : 1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const total = await Order.countDocuments(filter);

        res.json({
            success: true,
            data: {
                orders,
                pagination: {
                    current: page,
                    pages: Math.ceil(total / limit),
                    total
                }
            }
        });
    } catch (error) {
        console.error('Get all orders error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

// Get Order Statistics
const getOrderStatistics = async (req, res) => {
    try {
        const stats = await Order.aggregate([
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 }
                }
            }
        ]);

        const totalOrders = await Order.countDocuments();
        const totalRevenue = await Order.aggregate([
            { $match: { status: 'delivered' } },
            { $group: { _id: null, total: { $sum: '$total' } } }
        ]);

        res.json({
            success: true,
            data: {
                statusBreakdown: stats,
                totalOrders,
                totalRevenue: totalRevenue[0]?.total || 0
            }
        });
    } catch (error) {
        console.error('Get order statistics error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

// Notification Functions
const sendStatusUpdateNotification = async (order, oldStatus, newStatus) => {
    try {
        const user = await User.findById(order.user);
        if (!user) return;

        const statusMessages = {
            'processing': 'Your order is now being processed and prepared for shipping.',
            'shipped': 'Great news! Your order has been shipped and is on its way.',
            'out_for_delivery': 'Your order is out for delivery and should arrive today.',
            'delivered': 'Your order has been successfully delivered!',
            'cancelled': 'Your order has been cancelled as requested.',
            'returned': 'Your order has been returned and is being processed.'
        };

        const message = statusMessages[newStatus] || `Your order status has been updated to ${newStatus}.`;

        // Send email notification if transporter is configured
        if (transporter) {
            try {
                await transporter.sendMail({
                    from: process.env.EMAIL_USER,
                    to: user.email,
                    subject: `Order ${order.orderNumber} Status Update`,
                    html: `
                        <h2>Order Status Update</h2>
                        <p>Dear ${user.firstName},</p>
                        <p>${message}</p>
                        <p><strong>Order Number:</strong> ${order.orderNumber}</p>
                        <p><strong>Status:</strong> ${newStatus.replace('_', ' ').toUpperCase()}</p>
                        <p>You can track your order at: ${process.env.FRONTEND_URL || 'http://localhost:3000'}/orders/tracking/${order._id}</p>
                    `
                });

                // Add email notification to order
                order.notifications.push({
                    type: 'email',
                    status: 'sent',
                    sentAt: new Date(),
                    content: message,
                    recipient: user.email
                });
            } catch (emailError) {
                console.error('Email notification error:', emailError);
                order.notifications.push({
                    type: 'email',
                    status: 'failed',
                    sentAt: new Date(),
                    content: message,
                    recipient: user.email
                });
            }
        }

        // Send SMS notification if Twilio is configured and phone number exists
        if (twilioClient && user.phone) {
            try {
                await twilioClient.messages.create({
                    body: `Jewelora: ${message} Order #${order.orderNumber}`,
                    from: process.env.TWILIO_PHONE_NUMBER,
                    to: user.phone
                });

                // Add SMS notification to order
                order.notifications.push({
                    type: 'sms',
                    status: 'sent',
                    sentAt: new Date(),
                    content: message,
                    recipient: user.phone
                });
            } catch (smsError) {
                console.error('SMS notification error:', smsError);
                order.notifications.push({
                    type: 'sms',
                    status: 'failed',
                    sentAt: new Date(),
                    content: message,
                    recipient: user.phone
                });
            }
        }

        await order.save();
    } catch (error) {
        console.error('Send notification error:', error);
    }
};

const sendDeliveryConfirmationNotification = async (order) => {
    try {
        const user = await User.findById(order.user);
        if (!user) return;

        const message = `Your order ${order.orderNumber} has been successfully delivered! Thank you for choosing Jewelora.`;

        // Send email confirmation if transporter is configured
        if (transporter) {
            try {
                await transporter.sendMail({
                    from: process.env.EMAIL_USER,
                    to: user.email,
                    subject: `Order ${order.orderNumber} Delivered Successfully`,
                    html: `
                        <h2>Order Delivered Successfully!</h2>
                        <p>Dear ${user.firstName},</p>
                        <p>${message}</p>
                        <p><strong>Order Number:</strong> ${order.orderNumber}</p>
                        <p><strong>Delivered At:</strong> ${order.proofOfDelivery.deliveredAt}</p>
                        <p><strong>Delivered By:</strong> ${order.proofOfDelivery.deliveredBy}</p>
                        <p>Thank you for your business!</p>
                    `
                });
            } catch (emailError) {
                console.error('Delivery email notification error:', emailError);
            }
        }

        // Send SMS confirmation if Twilio is configured
        if (twilioClient && user.phone) {
            try {
                await twilioClient.messages.create({
                    body: `Jewelora: ${message}`,
                    from: process.env.TWILIO_PHONE_NUMBER,
                    to: user.phone
                });
            } catch (smsError) {
                console.error('Delivery SMS notification error:', smsError);
            }
        }
    } catch (error) {
        console.error('Send delivery confirmation error:', error);
    }
};

module.exports = {
    updateOrderStatus,
    updateTrackingLocation,
    getOrderTracking,
    generateInvoice,
    uploadProofOfDelivery,
    getAllOrders,
    getOrderStatistics
};
