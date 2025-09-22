const mongoose = require('mongoose');

const NotificationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    type: {
      type: String,
      required: true,
      enum: [
        'order_placed',
        'order_confirmed',
        'order_shipped',
        'order_delivered',
        'order_cancelled',
        'payment_success',
        'payment_failed',
        'feedback_received',
        'feedback_response',
        'offer_submitted',
        'offer_approved',
        'offer_rejected',
        'offer_completed',
        'product_restocked',
        'promotion_available',
        'account_created',
        'password_reset',
        'admin_alert',
        'system_maintenance'
      ],
      index: true
    },
    title: {
      type: String,
      required: true,
      maxlength: 200
    },
    message: {
      type: String,
      required: true,
      maxlength: 1000
    },
    data: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },
    isRead: {
      type: Boolean,
      default: false,
      index: true
    },
    isEmailSent: {
      type: Boolean,
      default: false
    },
    emailSentAt: {
      type: Date,
      default: null
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium',
      index: true
    },
    category: {
      type: String,
      enum: ['order', 'payment', 'feedback', 'offer', 'product', 'account', 'system', 'marketing'],
      required: true,
      index: true
    },
    expiresAt: {
      type: Date,
      default: null,
      index: true
    },
    readAt: {
      type: Date,
      default: null
    }
  },
  { 
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Indexes for better performance
NotificationSchema.index({ userId: 1, createdAt: -1 });
NotificationSchema.index({ userId: 1, isRead: 1 });
NotificationSchema.index({ type: 1, createdAt: -1 });
NotificationSchema.index({ category: 1, createdAt: -1 });
NotificationSchema.index({ priority: 1, createdAt: -1 });

// Virtual for time ago
NotificationSchema.virtual('timeAgo').get(function() {
  const now = new Date();
  const diff = now - this.createdAt;
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return this.createdAt.toLocaleDateString();
});

// Virtual for priority color
NotificationSchema.virtual('priorityColor').get(function() {
  const colors = {
    low: '#95a5a6',
    medium: '#3498db',
    high: '#f39c12',
    urgent: '#e74c3c'
  };
  return colors[this.priority] || colors.medium;
});

// Virtual for type icon
NotificationSchema.virtual('typeIcon').get(function() {
  const icons = {
    order_placed: '🛒',
    order_confirmed: '✅',
    order_shipped: '🚚',
    order_delivered: '📦',
    order_cancelled: '❌',
    payment_success: '💳',
    payment_failed: '⚠️',
    feedback_received: '💬',
    feedback_response: '💬',
    offer_submitted: '💎',
    offer_approved: '✅',
    offer_rejected: '❌',
    offer_completed: '🎉',
    product_restocked: '📦',
    promotion_available: '🎁',
    account_created: '👤',
    password_reset: '🔐',
    admin_alert: '🚨',
    system_maintenance: '🔧'
  };
  return icons[this.type] || '🔔';
});

// Static method to create notification
NotificationSchema.statics.createNotification = async function(notificationData) {
  const notification = new this(notificationData);
  await notification.save();
  return notification;
};

// Static method to get user notifications
NotificationSchema.statics.getUserNotifications = async function(userId, options = {}) {
  const {
    limit = 20,
    skip = 0,
    unreadOnly = false,
    category = null,
    type = null
  } = options;

  const filter = { userId };
  
  if (unreadOnly) filter.isRead = false;
  if (category) filter.category = category;
  if (type) filter.type = type;

  return await this.find(filter)
    .sort({ createdAt: -1 })
    .limit(limit)
    .skip(skip)
    .populate('userId', 'name email');
};

// Static method to mark as read
NotificationSchema.statics.markAsRead = async function(notificationId, userId) {
  return await this.findOneAndUpdate(
    { _id: notificationId, userId },
    { isRead: true, readAt: new Date() },
    { new: true }
  );
};

// Static method to mark all as read
NotificationSchema.statics.markAllAsRead = async function(userId) {
  return await this.updateMany(
    { userId, isRead: false },
    { isRead: true, readAt: new Date() }
  );
};

// Static method to get unread count
NotificationSchema.statics.getUnreadCount = async function(userId) {
  return await this.countDocuments({ userId, isRead: false });
};

// Static method to cleanup old notifications
NotificationSchema.statics.cleanupOldNotifications = async function(daysOld = 30) {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - daysOld);
  
  return await this.deleteMany({
    createdAt: { $lt: cutoffDate },
    isRead: true
  });
};

module.exports = mongoose.model('Notification', NotificationSchema);