const express = require('express');
const router = express.Router();
const Feedback = require('../Models/FeedbackModel');

// @route   POST /api/feedback
// @desc    Create new feedback
// @access  Public
router.post('/', async (req, res) => {
  try {
    const {
      customerName,
      email,
      phone,
      rating,
      feedbackType,
      subject,
      message,
      productId,
      orderId
    } = req.body;

    // Validation
    if (!customerName || !email || !phone || !rating || !feedbackType || !subject || !message) {
      return res.status(400).json({ 
        success: false,
        message: 'All required fields must be provided' 
      });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ 
        success: false,
        message: 'Rating must be between 1 and 5' 
      });
    }

    const validTypes = ['product', 'service', 'delivery', 'website', 'general'];
    if (!validTypes.includes(feedbackType)) {
      return res.status(400).json({ 
        success: false,
        message: 'Invalid feedback type' 
      });
    }

    // Create new feedback
    const feedback = new Feedback({
      customerName,
      email,
      phone,
      rating,
      feedbackType,
      subject,
      message,
      productId: productId || null,
      orderId: orderId || null,
      isPublic: true  // Make feedback public by default
    });

    await feedback.save();

    res.status(201).json({
      success: true,
      message: 'Feedback submitted successfully',
      feedback: {
        id: feedback._id,
        customerName: feedback.customerName,
        rating: feedback.rating,
        feedbackType: feedback.feedbackType,
        subject: feedback.subject,
        status: feedback.status,
        createdAt: feedback.createdAt
      }
    });

  } catch (error) {
    console.error('Error creating feedback:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error while creating feedback',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @route   GET /api/feedback
// @desc    Get all feedback (with pagination and filtering)
// @access  Public (for public feedback only)
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    
    // Check if this is an admin request
    const isAdmin = req.query.admin === 'true';
    const filter = isAdmin ? {} : { isPublic: true };
    
    // Optional filters
    if (req.query.rating) {
      filter.rating = parseInt(req.query.rating);
    }
    if (req.query.feedbackType) {
      filter.feedbackType = req.query.feedbackType;
    }
    if (req.query.status) {
      filter.status = req.query.status;
    }

    // Select different fields based on admin access
    const selectFields = isAdmin 
      ? 'customerName email phone rating feedbackType subject message productId orderId status isPublic adminResponse adminResponseDate createdAt updatedAt'
      : 'customerName rating feedbackType subject message createdAt';
    
    const feedback = await Feedback.find(filter)
      .select(selectFields)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Feedback.countDocuments(filter);

    res.json({
      success: true,
      feedback,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalFeedback: total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });

  } catch (error) {
    console.error('Error fetching feedback:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error while fetching feedback',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @route   GET /api/feedback/:id
// @desc    Get single feedback by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const feedback = await Feedback.findById(req.params.id)
      .select('customerName rating feedbackType subject message createdAt isPublic');

    if (!feedback) {
      return res.status(404).json({ 
        success: false,
        message: 'Feedback not found' 
      });
    }

    if (!feedback.isPublic) {
      return res.status(403).json({ 
        success: false,
        message: 'This feedback is not public' 
      });
    }

    res.json({
      success: true,
      feedback
    });

  } catch (error) {
    console.error('Error fetching feedback:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error while fetching feedback' 
    });
  }
});

// @route   GET /api/feedback/stats/overview
// @desc    Get feedback statistics
// @access  Public
router.get('/stats/overview', async (req, res) => {
  try {
    const stats = await Feedback.aggregate([
      {
        $group: {
          _id: null,
          totalFeedback: { $sum: 1 },
          averageRating: { $avg: '$rating' },
          ratingDistribution: {
            $push: '$rating'
          },
          typeDistribution: {
            $push: '$feedbackType'
          }
        }
      }
    ]);

    if (stats.length === 0) {
      return res.json({
        success: true,
        totalFeedback: 0,
        averageRating: 0,
        ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
        typeDistribution: {}
      });
    }

    const result = stats[0];
    
    // Calculate rating distribution
    const ratingDist = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    result.ratingDistribution.forEach(rating => {
      ratingDist[rating]++;
    });

    // Calculate type distribution
    const typeDist = {};
    result.typeDistribution.forEach(type => {
      typeDist[type] = (typeDist[type] || 0) + 1;
    });

    res.json({
      success: true,
      totalFeedback: result.totalFeedback,
      averageRating: Math.round(result.averageRating * 10) / 10,
      ratingDistribution: ratingDist,
      typeDistribution: typeDist
    });

  } catch (error) {
    console.error('Error fetching feedback stats:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error while fetching feedback statistics' 
    });
  }
});

// @route   PUT /api/feedback/:id
// @desc    Update feedback by ID
// @access  Public
router.put('/:id', async (req, res) => {
  try {
    const {
      customerName,
      email,
      phone,
      rating,
      feedbackType,
      subject,
      message,
      productId,
      orderId
    } = req.body;

    // Validation
    if (!customerName || !email || !phone || !rating || !feedbackType || !subject || !message) {
      return res.status(400).json({ 
        success: false,
        message: 'All required fields must be provided' 
      });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ 
        success: false,
        message: 'Rating must be between 1 and 5' 
      });
    }

    const validTypes = ['product', 'service', 'delivery', 'website', 'general'];
    if (!validTypes.includes(feedbackType)) {
      return res.status(400).json({ 
        success: false,
        message: 'Invalid feedback type' 
      });
    }

    const feedback = await Feedback.findById(req.params.id);
    
    if (!feedback) {
      return res.status(404).json({ 
        success: false,
        message: 'Feedback not found' 
      });
    }

    // Update feedback
    feedback.customerName = customerName;
    feedback.email = email;
    feedback.phone = phone;
    feedback.rating = rating;
    feedback.feedbackType = feedbackType;
    feedback.subject = subject;
    feedback.message = message;
    feedback.productId = productId || null;
    feedback.orderId = orderId || null;

    await feedback.save();

    res.json({
      success: true,
      message: 'Feedback updated successfully',
      feedback: {
        id: feedback._id,
        customerName: feedback.customerName,
        email: feedback.email,
        phone: feedback.phone,
        rating: feedback.rating,
        feedbackType: feedback.feedbackType,
        subject: feedback.subject,
        message: feedback.message,
        productId: feedback.productId,
        orderId: feedback.orderId,
        status: feedback.status,
        updatedAt: feedback.updatedAt
      }
    });

  } catch (error) {
    console.error('Error updating feedback:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error while updating feedback',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @route   PUT /api/feedback/:id/status
// @desc    Update feedback status (admin only)
// @access  Protected
router.put('/:id/status', async (req, res) => {
  try {
    const { status, adminResponse } = req.body;

    const validStatuses = ['pending', 'reviewed', 'resolved', 'closed'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ 
        success: false,
        message: 'Invalid status' 
      });
    }

    const feedback = await Feedback.findById(req.params.id);
    
    if (!feedback) {
      return res.status(404).json({ 
        success: false,
        message: 'Feedback not found' 
      });
    }

    feedback.status = status;
    if (adminResponse) {
      feedback.adminResponse = adminResponse;
      feedback.adminResponseDate = new Date();
    }

    await feedback.save();

    res.json({
      success: true,
      message: 'Feedback status updated successfully',
      feedback: {
        id: feedback._id,
        status: feedback.status,
        adminResponse: feedback.adminResponse,
        adminResponseDate: feedback.adminResponseDate
      }
    });

  } catch (error) {
    console.error('Error updating feedback status:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error while updating feedback status',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @route   DELETE /api/feedback/:id
// @desc    Delete feedback by ID
// @access  Protected
router.delete('/:id', async (req, res) => {
  try {
    const feedback = await Feedback.findById(req.params.id);
    
    if (!feedback) {
      return res.status(404).json({ 
        success: false,
        message: 'Feedback not found' 
      });
    }

    await Feedback.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Feedback deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting feedback:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error while deleting feedback',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

module.exports = router;
