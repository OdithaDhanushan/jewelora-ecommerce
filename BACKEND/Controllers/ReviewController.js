const Review = require("../Models/ReviewModel");
const Product = require("../Models/ProductModel");
const Order = require("../Models/OrderModel");

// Create Review
const createReview = async (req, res) => {
    try {
        const { productId, rating, title, comment, images, orderId } = req.body;

        // Validate required fields
        if (!productId || !rating || !comment) {
            return res.status(400).json({ 
                success: false, 
                message: "Product ID, rating, and comment are required" 
            });
        }

        if (rating < 1 || rating > 5) {
            return res.status(400).json({ 
                success: false, 
                message: "Rating must be between 1 and 5" 
            });
        }

        // Check if product exists
        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({ 
                success: false, 
                message: "Product not found" 
            });
        }

        // Check if user already reviewed this product
        const existingReview = await Review.findOne({ 
            user: req.user.userId, 
            product: productId 
        });

        if (existingReview) {
            return res.status(400).json({ 
                success: false, 
                message: "You have already reviewed this product" 
            });
        }

        // Verify user purchased the product (optional - if orderId provided)
        if (orderId) {
            const order = await Order.findOne({ 
                _id: orderId, 
                user: req.user.userId,
                status: 'delivered'
            });

            if (!order) {
                return res.status(400).json({ 
                    success: false, 
                    message: "Invalid order or order not delivered yet" 
                });
            }

            const hasProduct = order.items.some(item => 
                item.product.toString() === productId
            );

            if (!hasProduct) {
                return res.status(400).json({ 
                    success: false, 
                    message: "Product not found in this order" 
                });
            }
        }

        // Create review
        const review = new Review({
            user: req.user.userId,
            product: productId,
            order: orderId,
            rating,
            title,
            comment,
            images: images || [],
            isVerified: !!orderId // Verified if order ID is provided
        });

        await review.save();
        await review.populate('user', 'firstName lastName');

        // Update product ratings
        const allReviews = await Review.find({ product: productId });
        const averageRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;

        await Product.findByIdAndUpdate(productId, {
            'ratings.average': Math.round(averageRating * 10) / 10,
            'ratings.count': allReviews.length
        });

        res.status(201).json({
            success: true,
            message: "Review created successfully",
            data: { review }
        });
    } catch (error) {
        console.error('Create review error:', error);
        res.status(500).json({ 
            success: false, 
            message: "Internal server error" 
        });
    }
};

// Get Product Reviews
const getProductReviews = async (req, res) => {
    try {
        const { productId } = req.params;
        const { page = 1, limit = 10, sort = 'newest' } = req.query;

        let sortObj = { createdAt: -1 };
        if (sort === 'oldest') sortObj = { createdAt: 1 };
        if (sort === 'highest') sortObj = { rating: -1 };
        if (sort === 'lowest') sortObj = { rating: 1 };

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const reviews = await Review.find({ 
            product: productId, 
            isActive: true 
        })
        .populate('user', 'firstName lastName')
        .sort(sortObj)
        .skip(skip)
        .limit(parseInt(limit));

        const totalReviews = await Review.countDocuments({ 
            product: productId, 
            isActive: true 
        });

        // Get rating distribution
        const ratingDistribution = await Review.aggregate([
            { $match: { product: productId, isActive: true } },
            { $group: { _id: '$rating', count: { $sum: 1 } } },
            { $sort: { _id: -1 } }
        ]);

        res.json({
            success: true,
            data: {
                reviews,
                ratingDistribution,
                pagination: {
                    currentPage: parseInt(page),
                    totalPages: Math.ceil(totalReviews / parseInt(limit)),
                    totalReviews,
                    hasNext: skip + reviews.length < totalReviews,
                    hasPrev: parseInt(page) > 1
                }
            }
        });
    } catch (error) {
        console.error('Get product reviews error:', error);
        res.status(500).json({ 
            success: false, 
            message: "Internal server error" 
        });
    }
};

// Get User Reviews
const getUserReviews = async (req, res) => {
    try {
        const { page = 1, limit = 10 } = req.query;
        const skip = (parseInt(page) - 1) * parseInt(limit);

        const reviews = await Review.find({ user: req.user.userId })
            .populate('product', 'name images')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        const totalReviews = await Review.countDocuments({ user: req.user.userId });

        res.json({
            success: true,
            data: {
                reviews,
                pagination: {
                    currentPage: parseInt(page),
                    totalPages: Math.ceil(totalReviews / parseInt(limit)),
                    totalReviews,
                    hasNext: skip + reviews.length < totalReviews,
                    hasPrev: parseInt(page) > 1
                }
            }
        });
    } catch (error) {
        console.error('Get user reviews error:', error);
        res.status(500).json({ 
            success: false, 
            message: "Internal server error" 
        });
    }
};

// Update Review
const updateReview = async (req, res) => {
    try {
        const { reviewId } = req.params;
        const { rating, title, comment, images } = req.body;

        const review = await Review.findOne({ 
            _id: reviewId, 
            user: req.user.userId 
        });

        if (!review) {
            return res.status(404).json({ 
                success: false, 
                message: "Review not found" 
            });
        }

        // Update fields
        if (rating) review.rating = rating;
        if (title !== undefined) review.title = title;
        if (comment !== undefined) review.comment = comment;
        if (images !== undefined) review.images = images;

        await review.save();
        await review.populate('user', 'firstName lastName');

        // Update product ratings if rating changed
        if (rating) {
            const allReviews = await Review.find({ product: review.product });
            const averageRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;

            await Product.findByIdAndUpdate(review.product, {
                'ratings.average': Math.round(averageRating * 10) / 10,
                'ratings.count': allReviews.length
            });
        }

        res.json({
            success: true,
            message: "Review updated successfully",
            data: { review }
        });
    } catch (error) {
        console.error('Update review error:', error);
        res.status(500).json({ 
            success: false, 
            message: "Internal server error" 
        });
    }
};

// Delete Review
const deleteReview = async (req, res) => {
    try {
        const { reviewId } = req.params;

        const review = await Review.findOne({ 
            _id: reviewId, 
            user: req.user.userId 
        });

        if (!review) {
            return res.status(404).json({ 
                success: false, 
                message: "Review not found" 
            });
        }

        await Review.findByIdAndDelete(reviewId);

        // Update product ratings
        const allReviews = await Review.find({ product: review.product });
        if (allReviews.length > 0) {
            const averageRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;
            await Product.findByIdAndUpdate(review.product, {
                'ratings.average': Math.round(averageRating * 10) / 10,
                'ratings.count': allReviews.length
            });
        } else {
            await Product.findByIdAndUpdate(review.product, {
                'ratings.average': 0,
                'ratings.count': 0
            });
        }

        res.json({
            success: true,
            message: "Review deleted successfully"
        });
    } catch (error) {
        console.error('Delete review error:', error);
        res.status(500).json({ 
            success: false, 
            message: "Internal server error" 
        });
    }
};

// Mark Review as Helpful
const markHelpful = async (req, res) => {
    try {
        const { reviewId } = req.params;

        const review = await Review.findById(reviewId);
        if (!review) {
            return res.status(404).json({ 
                success: false, 
                message: "Review not found" 
            });
        }

        const userId = req.user.userId.toString();
        
        if (review.helpful.includes(userId)) {
            // Remove from helpful
            review.helpful.pull(userId);
        } else {
            // Add to helpful
            review.helpful.push(userId);
        }

        await review.save();

        res.json({
            success: true,
            message: "Review helpful status updated",
            data: { 
                isHelpful: review.helpful.includes(userId),
                helpfulCount: review.helpful.length
            }
        });
    } catch (error) {
        console.error('Mark helpful error:', error);
        res.status(500).json({ 
            success: false, 
            message: "Internal server error" 
        });
    }
};

module.exports = {
    createReview,
    getProductReviews,
    getUserReviews,
    updateReview,
    deleteReview,
    markHelpful
};
