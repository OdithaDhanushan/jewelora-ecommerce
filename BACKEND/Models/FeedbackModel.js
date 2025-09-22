const mongoose = require('mongoose');

const FeedbackSchema = new mongoose.Schema(
  {
    customerName: { 
      type: String, 
      required: true,
      trim: true,
      maxlength: 100
    },
    email: { 
      type: String, 
      required: true,
      trim: true,
      lowercase: true,
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
    },
    phone: { 
      type: String, 
      required: true,
      trim: true,
      maxlength: 20
    },
    rating: { 
      type: Number, 
      required: true,
      min: 1,
      max: 5,
      validate: {
        validator: Number.isInteger,
        message: 'Rating must be an integer between 1 and 5'
      }
    },
    feedbackType: { 
      type: String, 
      required: true,
      enum: ['product', 'service', 'delivery', 'website', 'general'],
      lowercase: true
    },
    subject: { 
      type: String, 
      required: true,
      trim: true,
      maxlength: 200
    },
    message: { 
      type: String, 
      required: true,
      trim: true,
      maxlength: 1000
    },
    productId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'Product',
      default: null
    },
    orderId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'Order',
      default: null
    },
    status: {
      type: String,
      enum: ['pending', 'reviewed', 'resolved', 'closed'],
      default: 'pending',
      index: true
    },
    isPublic: {
      type: Boolean,
      default: true,
      index: true
    },
    adminResponse: {
      type: String,
      trim: true,
      maxlength: 500,
      default: null
    },
    adminResponseDate: {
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
FeedbackSchema.index({ createdAt: -1 });
FeedbackSchema.index({ rating: -1 });
FeedbackSchema.index({ feedbackType: 1 });
FeedbackSchema.index({ status: 1, isPublic: 1 });

// Virtual for formatted date
FeedbackSchema.virtual('formattedDate').get(function() {
  return this.createdAt.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
});

// Virtual for rating stars
FeedbackSchema.virtual('ratingStars').get(function() {
  return '★'.repeat(this.rating) + '☆'.repeat(5 - this.rating);
});

module.exports = mongoose.model('Feedback', FeedbackSchema);