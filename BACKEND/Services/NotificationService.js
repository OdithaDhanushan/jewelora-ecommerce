const Notification = require('../Models/NotificationModel');
const User = require('../Models/UserModel');
const nodemailer = require('nodemailer');

class NotificationService {
  constructor() {
    this.emailTransporter = this.createEmailTransporter();
  }

  createEmailTransporter() {
    return nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER || 'your-email@gmail.com',
        pass: process.env.EMAIL_PASS || 'your-app-password'
      }
    });
  }

  // Create notification for a specific user
  async createNotification(userId, notificationData) {
    try {
      const notification = await Notification.createNotification({
        userId,
        ...notificationData
      });

      // Send email notification if enabled
      if (notificationData.sendEmail !== false) {
        await this.sendEmailNotification(notification);
      }

      return notification;
    } catch (error) {
      console.error('Error creating notification:', error);
      throw error;
    }
  }

  // Send email notification
  async sendEmailNotification(notification) {
    try {
      const user = await User.findById(notification.userId);
      if (!user || !user.email) return;

      const emailTemplate = this.getEmailTemplate(notification);
      
      const mailOptions = {
        from: process.env.EMAIL_USER || 'noreply@jewelora.com',
        to: user.email,
        subject: `Jewelora - ${notification.title}`,
        html: emailTemplate
      };

      await this.emailTransporter.sendMail(mailOptions);
      
      // Update notification as email sent
      await Notification.findByIdAndUpdate(notification._id, {
        isEmailSent: true,
        emailSentAt: new Date()
      });

    } catch (error) {
      console.error('Error sending email notification:', error);
    }
  }

  // Get email template based on notification type
  getEmailTemplate(notification) {
    const baseTemplate = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .notification-icon { font-size: 48px; margin-bottom: 20px; }
          .priority-high { border-left: 5px solid #e74c3c; }
          .priority-medium { border-left: 5px solid #f39c12; }
          .priority-low { border-left: 5px solid #95a5a6; }
          .footer { text-align: center; margin-top: 30px; color: #666; font-size: 12px; }
          .button { display: inline-block; background: #3498db; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Jewelora</h1>
            <p>Your Premium Jewelry Experience</p>
          </div>
          <div class="content priority-${notification.priority}">
            <div class="notification-icon">${notification.typeIcon}</div>
            <h2>${notification.title}</h2>
            <p>${notification.message}</p>
            ${this.getAdditionalContent(notification)}
            <div class="footer">
              <p>This notification was sent from Jewelora. If you have any questions, please contact our support team.</p>
              <p>© 2024 Jewelora. All rights reserved.</p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `;

    return baseTemplate;
  }

  // Get additional content based on notification type
  getAdditionalContent(notification) {
    switch (notification.type) {
      case 'order_placed':
        return `
          <p><strong>Order Details:</strong></p>
          <ul>
            <li>Order ID: ${notification.data.orderId || 'N/A'}</li>
            <li>Total Amount: ${notification.data.totalAmount || 'N/A'}</li>
            <li>Status: ${notification.data.status || 'Processing'}</li>
          </ul>
          <a href="${process.env.FRONTEND_URL || 'http://localhost:3003'}/orders" class="button">View Order</a>
        `;
      
      case 'feedback_response':
        return `
          <p><strong>Admin Response:</strong></p>
          <p style="background: #e8f5e8; padding: 15px; border-radius: 5px; border-left: 4px solid #27ae60;">
            ${notification.data.adminResponse || 'Thank you for your feedback!'}
          </p>
          <a href="${process.env.FRONTEND_URL || 'http://localhost:3003'}/feedback" class="button">View Feedback</a>
        `;
      
      case 'offer_approved':
        return `
          <p><strong>Custom Order Details:</strong></p>
          <ul>
            <li>Order Type: ${notification.data.jewelryType || 'N/A'}</li>
            <li>Estimated Price: ${notification.data.estimatedPrice || 'N/A'}</li>
            <li>Status: Approved</li>
          </ul>
          <a href="${process.env.FRONTEND_URL || 'http://localhost:3003'}/offers" class="button">View Custom Order</a>
        `;
      
      default:
        return '';
    }
  }

  // Create order-related notifications
  async createOrderNotification(userId, orderData, type) {
    const notificationTypes = {
      'order_placed': {
        title: 'Order Placed Successfully! 🛒',
        message: `Your order #${orderData.orderId} has been placed successfully. We'll start processing it soon.`,
        category: 'order',
        priority: 'high',
        data: {
          orderId: orderData.orderId,
          totalAmount: orderData.totalAmount,
          status: 'Processing'
        }
      },
      'order_confirmed': {
        title: 'Order Confirmed! ✅',
        message: `Your order #${orderData.orderId} has been confirmed and is being prepared for shipment.`,
        category: 'order',
        priority: 'medium',
        data: {
          orderId: orderData.orderId,
          status: 'Confirmed'
        }
      },
      'order_shipped': {
        title: 'Order Shipped! 🚚',
        message: `Your order #${orderData.orderId} has been shipped. Track your package with tracking number: ${orderData.trackingNumber}`,
        category: 'order',
        priority: 'medium',
        data: {
          orderId: orderData.orderId,
          trackingNumber: orderData.trackingNumber,
          status: 'Shipped'
        }
      },
      'order_delivered': {
        title: 'Order Delivered! 📦',
        message: `Your order #${orderData.orderId} has been delivered successfully. We hope you love your new jewelry!`,
        category: 'order',
        priority: 'medium',
        data: {
          orderId: orderData.orderId,
          status: 'Delivered'
        }
      }
    };

    const notificationData = notificationTypes[type];
    if (notificationData) {
      return await this.createNotification(userId, notificationData);
    }
  }

  // Create feedback-related notifications
  async createFeedbackNotification(userId, feedbackData, type) {
    const notificationTypes = {
      'feedback_received': {
        title: 'New Feedback Received! 💬',
        message: `You have received new feedback from ${feedbackData.customerName}. Rating: ${feedbackData.rating}/5 stars.`,
        category: 'feedback',
        priority: 'medium',
        data: {
          feedbackId: feedbackData.feedbackId,
          customerName: feedbackData.customerName,
          rating: feedbackData.rating,
          feedbackType: feedbackData.feedbackType
        }
      },
      'feedback_response': {
        title: 'Response to Your Feedback! 💬',
        message: `We have responded to your feedback. Thank you for helping us improve our service!`,
        category: 'feedback',
        priority: 'medium',
        data: {
          feedbackId: feedbackData.feedbackId,
          adminResponse: feedbackData.adminResponse
        }
      }
    };

    const notificationData = notificationTypes[type];
    if (notificationData) {
      return await this.createNotification(userId, notificationData);
    }
  }

  // Create offer-related notifications
  async createOfferNotification(userId, offerData, type) {
    const notificationTypes = {
      'offer_submitted': {
        title: 'Custom Order Submitted! 💎',
        message: `Your custom jewelry order has been submitted successfully. We'll review it and get back to you soon.`,
        category: 'offer',
        priority: 'medium',
        data: {
          offerId: offerData.offerId,
          jewelryType: offerData.jewelryType,
          estimatedPrice: offerData.estimatedPrice
        }
      },
      'offer_approved': {
        title: 'Custom Order Approved! ✅',
        message: `Great news! Your custom jewelry order has been approved. We'll start crafting your unique piece.`,
        category: 'offer',
        priority: 'high',
        data: {
          offerId: offerData.offerId,
          jewelryType: offerData.jewelryType,
          estimatedPrice: offerData.estimatedPrice
        }
      },
      'offer_rejected': {
        title: 'Custom Order Update ❌',
        message: `We're sorry, but your custom jewelry order couldn't be approved at this time. Please contact us for more details.`,
        category: 'offer',
        priority: 'medium',
        data: {
          offerId: offerData.offerId,
          reason: offerData.reason
        }
      },
      'offer_completed': {
        title: 'Custom Order Completed! 🎉',
        message: `Your custom jewelry is ready! We'll contact you soon to arrange delivery.`,
        category: 'offer',
        priority: 'high',
        data: {
          offerId: offerData.offerId,
          jewelryType: offerData.jewelryType
        }
      }
    };

    const notificationData = notificationTypes[type];
    if (notificationData) {
      return await this.createNotification(userId, notificationData);
    }
  }

  // Create payment-related notifications
  async createPaymentNotification(userId, paymentData, type) {
    const notificationTypes = {
      'payment_success': {
        title: 'Payment Successful! 💳',
        message: `Your payment of ${paymentData.amount} has been processed successfully.`,
        category: 'payment',
        priority: 'high',
        data: {
          amount: paymentData.amount,
          transactionId: paymentData.transactionId,
          orderId: paymentData.orderId
        }
      },
      'payment_failed': {
        title: 'Payment Failed ⚠️',
        message: `Your payment could not be processed. Please try again or contact support.`,
        category: 'payment',
        priority: 'urgent',
        data: {
          amount: paymentData.amount,
          orderId: paymentData.orderId,
          reason: paymentData.reason
        }
      }
    };

    const notificationData = notificationTypes[type];
    if (notificationData) {
      return await this.createNotification(userId, notificationData);
    }
  }

  // Create system notifications
  async createSystemNotification(userId, systemData, type) {
    const notificationTypes = {
      'account_created': {
        title: 'Welcome to Jewelora! 👤',
        message: `Welcome to Jewelora! Your account has been created successfully. Start exploring our beautiful jewelry collection.`,
        category: 'account',
        priority: 'medium',
        data: {
          accountType: systemData.accountType || 'Customer'
        }
      },
      'password_reset': {
        title: 'Password Reset Request 🔐',
        message: `You have requested a password reset. Please check your email for reset instructions.`,
        category: 'account',
        priority: 'high',
        data: {
          resetToken: systemData.resetToken
        }
      },
      'system_maintenance': {
        title: 'System Maintenance 🔧',
        message: `Scheduled maintenance will occur on ${systemData.maintenanceDate}. The system may be temporarily unavailable.`,
        category: 'system',
        priority: 'medium',
        data: {
          maintenanceDate: systemData.maintenanceDate,
          duration: systemData.duration
        }
      }
    };

    const notificationData = notificationTypes[type];
    if (notificationData) {
      return await this.createNotification(userId, notificationData);
    }
  }

  // Broadcast notification to all users
  async broadcastNotification(notificationData) {
    try {
      const users = await User.find({}, '_id');
      const notifications = [];

      for (const user of users) {
        const notification = await this.createNotification(user._id, {
          ...notificationData,
          sendEmail: false // Don't send email for broadcasts
        });
        notifications.push(notification);
      }

      return notifications;
    } catch (error) {
      console.error('Error broadcasting notification:', error);
      throw error;
    }
  }

  // Cleanup old notifications
  async cleanupOldNotifications(daysOld = 30) {
    try {
      const result = await Notification.cleanupOldNotifications(daysOld);
      console.log(`Cleaned up ${result.deletedCount} old notifications`);
      return result;
    } catch (error) {
      console.error('Error cleaning up notifications:', error);
      throw error;
    }
  }
}

module.exports = new NotificationService();
