const nodemailer = require('nodemailer');
const Order = require('../Models/OrderModel');
const User = require('../Models/UserModel');

// Email configuration (you'll need to set up your email service)
const transporter = nodemailer.createTransport({
    service: 'gmail', // or your preferred email service
    auth: {
        user: process.env.EMAIL_USER || 'your-email@gmail.com',
        pass: process.env.EMAIL_PASS || 'your-app-password'
    }
});

// Send order confirmation email
const sendOrderConfirmation = async (req, res) => {
    try {
        const { orderId } = req.params;
        const { email } = req.body;

        // Get order details
        const order = await Order.findById(orderId)
            .populate('items.product', 'name images')
            .populate('user', 'firstName lastName email');

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        // Create email content
        const emailContent = createOrderConfirmationEmail(order);
        const recipientEmail = email || order.user.email;

        // Send email
        const mailOptions = {
            from: process.env.EMAIL_USER || 'noreply@jwelora.com',
            to: recipientEmail,
            subject: `Order Confirmation - ${order.orderNumber}`,
            html: emailContent
        };

        await transporter.sendMail(mailOptions);

        res.json({
            success: true,
            message: 'Order confirmation email sent successfully'
        });

    } catch (error) {
        console.error('Error sending order confirmation email:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to send confirmation email'
        });
    }
};

// Create order confirmation email HTML content
const createOrderConfirmationEmail = (order) => {
    const itemsHtml = order.items.map(item => `
        <tr>
            <td style="padding: 10px; border-bottom: 1px solid #eee;">
                <img src="${item.product?.images?.[0] || '/placeholder.jpg'}" 
                     alt="${item.product?.name}" 
                     style="width: 60px; height: 60px; object-fit: cover; border-radius: 4px;">
            </td>
            <td style="padding: 10px; border-bottom: 1px solid #eee;">${item.product?.name || 'Product'}</td>
            <td style="padding: 10px; border-bottom: 1px solid #eee;">${item.quantity}</td>
            <td style="padding: 10px; border-bottom: 1px solid #eee;">$${item.price?.toFixed(2)}</td>
            <td style="padding: 10px; border-bottom: 1px solid #eee;">$${(item.price * item.quantity)?.toFixed(2)}</td>
        </tr>
    `).join('');

    return `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <title>Order Confirmation</title>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: linear-gradient(135deg, #d4af37 0%, #b8941f 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
                .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 8px 8px; }
                .order-info { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
                .items-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
                .items-table th { background: #d4af37; color: white; padding: 12px; text-align: left; }
                .total-row { font-weight: bold; background: #f8f9fa; }
                .footer { text-align: center; margin-top: 30px; color: #666; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>🏆 Jewelora</h1>
                    <h2>Order Confirmation</h2>
                    <p>Thank you for your purchase!</p>
                </div>
                
                <div class="content">
                    <div class="order-info">
                        <h3>Order Details</h3>
                        <p><strong>Order Number:</strong> ${order.orderNumber}</p>
                        <p><strong>Order Date:</strong> ${new Date(order.createdAt).toLocaleDateString()}</p>
                        <p><strong>Status:</strong> ${order.status.charAt(0).toUpperCase() + order.status.slice(1)}</p>
                        <p><strong>Payment Status:</strong> ${order.paymentStatus === 'paid' ? 'Paid' : 'Pending'}</p>
                    </div>

                    <h3>Items Ordered</h3>
                    <table class="items-table">
                        <thead>
                            <tr>
                                <th>Image</th>
                                <th>Product</th>
                                <th>Quantity</th>
                                <th>Price</th>
                                <th>Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${itemsHtml}
                        </tbody>
                    </table>

                    <div class="order-info">
                        <h3>Order Summary</h3>
                        <p><strong>Subtotal:</strong> $${order.subtotal?.toFixed(2)}</p>
                        <p><strong>Tax:</strong> $${order.tax?.toFixed(2)}</p>
                        <p><strong>Shipping:</strong> $${order.shipping?.toFixed(2)}</p>
                        ${order.discount > 0 ? `<p><strong>Discount:</strong> -$${order.discount?.toFixed(2)}</p>` : ''}
                        <p class="total-row"><strong>Total:</strong> $${(order.totalAmount || order.total)?.toFixed(2)}</p>
                    </div>

                    ${order.shippingAddress ? `
                        <div class="order-info">
                            <h3>Shipping Address</h3>
                            <p>${order.shippingAddress.street}<br>
                               ${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.zipCode}<br>
                               ${order.shippingAddress.country}</p>
                        </div>
                    ` : ''}

                    <div class="order-info">
                        <h3>What's Next?</h3>
                        <p>✅ Your payment has been processed successfully</p>
                        <p>📦 We'll start processing your order within 1-2 business days</p>
                        <p>📧 You'll receive shipping updates via email</p>
                        <p>🚚 Estimated delivery: 5-7 business days</p>
                    </div>
                </div>

                <div class="footer">
                    <p>Thank you for choosing Jewelora!</p>
                    <p>If you have any questions, please contact our customer service.</p>
                    <p><a href="mailto:support@jwelora.com">support@jwelora.com</a></p>
                </div>
            </div>
        </body>
        </html>
    `;
};

// Send shipping notification
const sendShippingNotification = async (req, res) => {
    try {
        const { orderId, trackingNumber, carrier } = req.body;

        const order = await Order.findById(orderId)
            .populate('user', 'firstName lastName email');

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        // Update order with tracking info
        order.trackingInfo = {
            trackingNumber,
            carrier,
            estimatedDelivery: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000) // 5 days from now
        };
        order.status = 'shipped';
        await order.save();

        // Send shipping notification email
        const emailContent = createShippingNotificationEmail(order);
        
        const mailOptions = {
            from: process.env.EMAIL_USER || 'noreply@jwelora.com',
            to: order.user.email,
            subject: `Your Order Has Shipped - ${order.orderNumber}`,
            html: emailContent
        };

        await transporter.sendMail(mailOptions);

        res.json({
            success: true,
            message: 'Shipping notification sent successfully'
        });

    } catch (error) {
        console.error('Error sending shipping notification:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to send shipping notification'
        });
    }
};

// Create shipping notification email HTML content
const createShippingNotificationEmail = (order) => {
    return `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <title>Order Shipped</title>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: linear-gradient(135deg, #d4af37 0%, #b8941f 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
                .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 8px 8px; }
                .tracking-info { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center; }
                .tracking-number { font-size: 1.5rem; font-weight: bold; color: #d4af37; margin: 10px 0; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>🚚 Your Order Has Shipped!</h1>
                </div>
                
                <div class="content">
                    <div class="tracking-info">
                        <h3>Order ${order.orderNumber} is on its way!</h3>
                        <p><strong>Carrier:</strong> ${order.trackingInfo.carrier}</p>
                        <p class="tracking-number">${order.trackingInfo.trackingNumber}</p>
                        <p><strong>Estimated Delivery:</strong> ${order.trackingInfo.estimatedDelivery.toLocaleDateString()}</p>
                    </div>

                    <p>You can track your package using the tracking number above on the carrier's website.</p>
                    <p>Thank you for your patience and for choosing Jewelora!</p>
                </div>
            </div>
        </body>
        </html>
    `;
};

// Placeholder functions for notification system
const getUserNotifications = async (req, res) => {
    try {
        res.json({
            success: true,
            data: {
                notifications: [],
                unreadCount: 0
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch notifications'
        });
    }
};

const getNotificationStats = async (req, res) => {
    try {
        res.json({
            success: true,
            data: {
                total: 0,
                unread: 0,
                read: 0
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch notification stats'
        });
    }
};

const markAsRead = async (req, res) => {
    try {
        res.json({
            success: true,
            message: 'Notifications marked as read'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to mark notifications as read'
        });
    }
};

const getOrderProgress = async (req, res) => {
    try {
        const { orderId } = req.params;
        res.json({
            success: true,
            data: {
                orderId,
                progress: [
                    { step: 'Order Placed', completed: true, date: new Date() },
                    { step: 'Processing', completed: false, date: null },
                    { step: 'Shipped', completed: false, date: null },
                    { step: 'Delivered', completed: false, date: null }
                ]
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch order progress'
        });
    }
};

const sendProductionUpdate = async (req, res) => {
    try {
        res.json({
            success: true,
            message: 'Production update sent successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to send production update'
        });
    }
};

const sendCustomMessage = async (req, res) => {
    try {
        res.json({
            success: true,
            message: 'Custom message sent successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to send custom message'
        });
    }
};

const updateProductionProgress = async (req, res) => {
    try {
        res.json({
            success: true,
            message: 'Production progress updated successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to update production progress'
        });
    }
};

module.exports = {
    sendOrderConfirmation,
    sendShippingNotification,
    getUserNotifications,
    getNotificationStats,
    markAsRead,
    getOrderProgress,
    sendProductionUpdate,
    sendCustomMessage,
    updateProductionProgress
};