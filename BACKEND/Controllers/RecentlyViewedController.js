const RecentlyViewed = require("../Models/RecentlyViewedModel");
const Product = require("../Models/ProductModel");

// Add Product to Recently Viewed
const addToRecentlyViewed = async (req, res) => {
    try {
        const { productId } = req.body;
        const userId = req.user.userId;

        // Validate product exists
        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({ 
                success: false, 
                message: "Product not found" 
            });
        }

        // Update or create recently viewed entry
        await RecentlyViewed.findOneAndUpdate(
            { user: userId, product: productId },
            { viewedAt: new Date() },
            { upsert: true, new: true }
        );

        // Cleanup old entries (keep only last 50)
        await RecentlyViewed.cleanupOldViews(userId);

        res.json({
            success: true,
            message: "Product added to recently viewed"
        });
    } catch (error) {
        console.error('Add to recently viewed error:', error);
        res.status(500).json({ 
            success: false, 
            message: "Internal server error" 
        });
    }
};

// Get User's Recently Viewed Products
const getRecentlyViewed = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { limit = 10 } = req.query;

        const recentlyViewed = await RecentlyViewed.find({ user: userId })
            .populate({
                path: 'product',
                match: { isActive: true }, // Only include active products
                select: 'name images price originalPrice category ratings inventory'
            })
            .sort({ viewedAt: -1 })
            .limit(parseInt(limit));

        // Filter out entries where product was deleted or deactivated
        const validRecentlyViewed = recentlyViewed.filter(item => item.product);

        res.json({
            success: true,
            data: {
                recentlyViewed: validRecentlyViewed
            }
        });
    } catch (error) {
        console.error('Get recently viewed error:', error);
        res.status(500).json({ 
            success: false, 
            message: "Internal server error" 
        });
    }
};

// Remove Product from Recently Viewed
const removeFromRecentlyViewed = async (req, res) => {
    try {
        const { productId } = req.params;
        const userId = req.user.userId;

        await RecentlyViewed.findOneAndDelete({
            user: userId,
            product: productId
        });

        res.json({
            success: true,
            message: "Product removed from recently viewed"
        });
    } catch (error) {
        console.error('Remove from recently viewed error:', error);
        res.status(500).json({ 
            success: false, 
            message: "Internal server error" 
        });
    }
};

// Clear All Recently Viewed
const clearRecentlyViewed = async (req, res) => {
    try {
        const userId = req.user.userId;

        await RecentlyViewed.deleteMany({ user: userId });

        res.json({
            success: true,
            message: "Recently viewed cleared successfully"
        });
    } catch (error) {
        console.error('Clear recently viewed error:', error);
        res.status(500).json({ 
            success: false, 
            message: "Internal server error" 
        });
    }
};

module.exports = {
    addToRecentlyViewed,
    getRecentlyViewed,
    removeFromRecentlyViewed,
    clearRecentlyViewed
};