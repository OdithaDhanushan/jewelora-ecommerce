const Wishlist = require("../Models/WishlistModel");
const Product = require("../Models/ProductModel");

// Get User's Wishlist
const getWishlist = async (req, res) => {
    try {
        const { page = 1, limit = 12 } = req.query;
        const skip = (parseInt(page) - 1) * parseInt(limit);

        const wishlist = await Wishlist.find({ user: req.user.userId })
            .populate('product', 'name images price ratings category')
            .sort({ addedAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        const totalItems = await Wishlist.countDocuments({ user: req.user.userId });

        res.json({
            success: true,
            data: {
                wishlist,
                pagination: {
                    currentPage: parseInt(page),
                    totalPages: Math.ceil(totalItems / parseInt(limit)),
                    totalItems,
                    hasNext: skip + wishlist.length < totalItems,
                    hasPrev: parseInt(page) > 1
                }
            }
        });
    } catch (error) {
        console.error('Get wishlist error:', error);
        res.status(500).json({ 
            success: false, 
            message: "Internal server error" 
        });
    }
};

// Add to Wishlist
const addToWishlist = async (req, res) => {
    try {
        const { productId } = req.body;

        // Check if product exists
        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({ 
                success: false, 
                message: "Product not found" 
            });
        }

        // Check if already in wishlist
        const existingWishlistItem = await Wishlist.findOne({ 
            user: req.user.userId, 
            product: productId 
        });

        if (existingWishlistItem) {
            return res.status(400).json({ 
                success: false, 
                message: "Product already in wishlist" 
            });
        }

        // Add to wishlist
        const wishlistItem = new Wishlist({
            user: req.user.userId,
            product: productId
        });

        await wishlistItem.save();
        await wishlistItem.populate('product', 'name images price ratings category');

        res.json({
            success: true,
            message: "Product added to wishlist successfully",
            data: { wishlistItem }
        });
    } catch (error) {
        console.error('Add to wishlist error:', error);
        res.status(500).json({ 
            success: false, 
            message: "Internal server error" 
        });
    }
};

// Remove from Wishlist
const removeFromWishlist = async (req, res) => {
    try {
        const { productId } = req.params;

        const wishlistItem = await Wishlist.findOneAndDelete({ 
            user: req.user.userId, 
            product: productId 
        });

        if (!wishlistItem) {
            return res.status(404).json({ 
                success: false, 
                message: "Product not found in wishlist" 
            });
        }

        res.json({
            success: true,
            message: "Product removed from wishlist successfully"
        });
    } catch (error) {
        console.error('Remove from wishlist error:', error);
        res.status(500).json({ 
            success: false, 
            message: "Internal server error" 
        });
    }
};

// Check if Product is in Wishlist
const checkWishlistStatus = async (req, res) => {
    try {
        const { productId } = req.params;

        const wishlistItem = await Wishlist.findOne({ 
            user: req.user.userId, 
            product: productId 
        });

        res.json({
            success: true,
            data: { 
                isInWishlist: !!wishlistItem,
                addedAt: wishlistItem?.addedAt 
            }
        });
    } catch (error) {
        console.error('Check wishlist status error:', error);
        res.status(500).json({ 
            success: false, 
            message: "Internal server error" 
        });
    }
};

module.exports = {
    getWishlist,
    addToWishlist,
    removeFromWishlist,
    checkWishlistStatus
};
