const express = require('express');
const router = express.Router();
const Notification = require('../Models/NotificationModel');
const { auth } = require('../Middleware/auth');

// @route   GET /api/notifications
// @desc    Get user notifications
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      unreadOnly = false,
      category = null,
      type = null
    } = req.query;

    const skip = (page - 1) * limit;
    const options = {
      limit: parseInt(limit),
      skip: parseInt(skip),
      unreadOnly: unreadOnly === 'true',
      category,
      type
    };

    const notifications = await Notification.getUserNotifications(req.user.id, options);
    const total = await Notification.countDocuments({ userId: req.user.id });
    const unreadCount = await Notification.getUnreadCount(req.user.id);

    res.json({
      success: true,
      notifications,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalNotifications: total,
        unreadCount
      }
    });

  } catch (error) {
    console.error('Error fetching notifications:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching notifications'
    });
  }
});

// @route   GET /api/notifications/unread-count
// @desc    Get unread notification count
// @access  Private
router.get('/unread-count', auth, async (req, res) => {
  try {
    const count = await Notification.getUnreadCount(req.user.id);
    
    res.json({
      success: true,
      unreadCount: count
    });

  } catch (error) {
    console.error('Error fetching unread count:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching unread count'
    });
  }
});

// @route   PUT /api/notifications/:id/read
// @desc    Mark notification as read
// @access  Private
router.put('/:id/read', auth, async (req, res) => {
  try {
    const notification = await Notification.markAsRead(req.params.id, req.user.id);
    
    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    res.json({
      success: true,
      message: 'Notification marked as read',
      notification
    });

  } catch (error) {
    console.error('Error marking notification as read:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while marking notification as read'
    });
  }
});

// @route   PUT /api/notifications/mark-all-read
// @desc    Mark all notifications as read
// @access  Private
router.put('/mark-all-read', auth, async (req, res) => {
  try {
    const result = await Notification.markAllAsRead(req.user.id);
    
    res.json({
      success: true,
      message: 'All notifications marked as read',
      modifiedCount: result.modifiedCount
    });

  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while marking notifications as read'
    });
  }
});

// @route   DELETE /api/notifications/:id
// @desc    Delete notification
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const notification = await Notification.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    res.json({
      success: true,
      message: 'Notification deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting notification:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting notification'
    });
  }
});

// @route   DELETE /api/notifications/clear-all
// @desc    Clear all notifications
// @access  Private
router.delete('/clear-all', auth, async (req, res) => {
  try {
    const result = await Notification.deleteMany({ userId: req.user.id });
    
    res.json({
      success: true,
      message: 'All notifications cleared',
      deletedCount: result.deletedCount
    });

  } catch (error) {
    console.error('Error clearing notifications:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while clearing notifications'
    });
  }
});

// @route   POST /api/notifications/create
// @desc    Create notification (admin only)
// @access  Private (Admin)
router.post('/create', auth, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin role required.'
      });
    }

    const {
      userId,
      type,
      title,
      message,
      data = {},
      priority = 'medium',
      category,
      expiresAt = null
    } = req.body;

    // Validation
    if (!userId || !type || !title || !message || !category) {
      return res.status(400).json({
        success: false,
        message: 'Required fields: userId, type, title, message, category'
      });
    }

    const notification = await Notification.createNotification({
      userId,
      type,
      title,
      message,
      data,
      priority,
      category,
      expiresAt: expiresAt ? new Date(expiresAt) : null
    });

    res.status(201).json({
      success: true,
      message: 'Notification created successfully',
      notification
    });

  } catch (error) {
    console.error('Error creating notification:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating notification'
    });
  }
});

// @route   GET /api/notifications/admin/stats
// @desc    Get notification statistics (admin only)
// @access  Private (Admin)
router.get('/admin/stats', auth, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin role required.'
      });
    }

    const stats = await Notification.aggregate([
      {
        $group: {
          _id: null,
          totalNotifications: { $sum: 1 },
          unreadNotifications: {
            $sum: { $cond: [{ $eq: ['$isRead', false] }, 1, 0] }
          },
          readNotifications: {
            $sum: { $cond: [{ $eq: ['$isRead', true] }, 1, 0] }
          },
          emailSentNotifications: {
            $sum: { $cond: [{ $eq: ['$isEmailSent', true] }, 1, 0] }
          }
        }
      }
    ]);

    const categoryStats = await Notification.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);

    const typeStats = await Notification.aggregate([
      {
        $group: {
          _id: '$type',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);

    const priorityStats = await Notification.aggregate([
      {
        $group: {
          _id: '$priority',
          count: { $sum: 1 }
        }
      }
    ]);

    res.json({
      success: true,
      stats: stats[0] || {
        totalNotifications: 0,
        unreadNotifications: 0,
        readNotifications: 0,
        emailSentNotifications: 0
      },
      categoryStats,
      typeStats,
      priorityStats
    });

  } catch (error) {
    console.error('Error fetching notification stats:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching notification statistics'
    });
  }
});

// @route   POST /api/notifications/admin/broadcast
// @desc    Broadcast notification to all users (admin only)
// @access  Private (Admin)
router.post('/admin/broadcast', auth, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin role required.'
      });
    }

    const {
      type,
      title,
      message,
      data = {},
      priority = 'medium',
      category,
      expiresAt = null
    } = req.body;

    // Validation
    if (!type || !title || !message || !category) {
      return res.status(400).json({
        success: false,
        message: 'Required fields: type, title, message, category'
      });
    }

    // Get all users
    const User = require('../Models/UserModel');
    const users = await User.find({}, '_id');

    // Create notifications for all users
    const notifications = [];
    for (const user of users) {
      const notification = await Notification.createNotification({
        userId: user._id,
        type,
        title,
        message,
        data,
        priority,
        category,
        expiresAt: expiresAt ? new Date(expiresAt) : null
      });
      notifications.push(notification);
    }

    res.status(201).json({
      success: true,
      message: `Notification broadcasted to ${notifications.length} users`,
      notificationCount: notifications.length
    });

  } catch (error) {
    console.error('Error broadcasting notification:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while broadcasting notification'
    });
  }
});

module.exports = router;