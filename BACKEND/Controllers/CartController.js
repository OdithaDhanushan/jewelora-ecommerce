const Cart = require("../Models/CartModel");
const Product = require("../Models/ProductModel");

// Get User's Cart
const getCart = async (req, res) => {
    try {
        let cart = await Cart.findOne({ user: req.user.userId })
            .populate('items.product', 'name images price inventory');

        if (!cart) {
            cart = new Cart({ user: req.user.userId, items: [] });
            await cart.save();
        }

        res.json({
            success: true,
            data: { cart }
        });
    } catch (error) {
        console.error('Get cart error:', error);
        res.status(500).json({ 
            success: false, 
            message: "Internal server error" 
        });
    }
};

// Add Item to Cart
const addToCart = async (req, res) => {
    try {
        const { productId, quantity = 1, customization = {} } = req.body;

        // Validate product exists
        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({ 
                success: false, 
                message: "Product not found" 
            });
        }

        if ((product.inventory?.quantity || product.stock || 0) < quantity) {
            return res.status(400).json({ 
                success: false, 
                message: "Insufficient inventory" 
            });
        }

        // Find or create cart
        let cart = await Cart.findOne({ user: req.user.userId });
        if (!cart) {
            cart = new Cart({ user: req.user.userId, items: [] });
        }

        // Check if item already exists with same customization
        const existingItemIndex = cart.items.findIndex(item => 
            item.product.toString() === productId &&
            JSON.stringify(item.customization) === JSON.stringify(customization)
        );

        if (existingItemIndex > -1) {
            // Update quantity
            cart.items[existingItemIndex].quantity += quantity;
        } else {
            // Add new item
            cart.items.push({
                product: productId,
                quantity,
                customization,
                price: product.price
            });
        }

        await cart.save();
        await cart.populate('items.product', 'name images price inventory');

        res.json({
            success: true,
            message: "Item added to cart successfully",
            data: { cart }
        });
    } catch (error) {
        console.error('Add to cart error:', error);
        res.status(500).json({ 
            success: false, 
            message: "Internal server error" 
        });
    }
};

// Update Cart Item
const updateCartItem = async (req, res) => {
    try {
        const { itemId } = req.params;
        const { quantity } = req.body;

        if (quantity < 1) {
            return res.status(400).json({ 
                success: false, 
                message: "Quantity must be at least 1" 
            });
        }

        const cart = await Cart.findOne({ user: req.user.userId });
        if (!cart) {
            return res.status(404).json({ 
                success: false, 
                message: "Cart not found" 
            });
        }

        const item = cart.items.id(itemId);
        if (!item) {
            return res.status(404).json({ 
                success: false, 
                message: "Cart item not found" 
            });
        }

        // Check inventory
        const product = await Product.findById(item.product);
        if ((product.inventory?.quantity || product.stock || 0) < quantity) {
            return res.status(400).json({ 
                success: false, 
                message: "Insufficient inventory" 
            });
        }

        item.quantity = quantity;
        await cart.save();
        await cart.populate('items.product', 'name images price inventory');

        res.json({
            success: true,
            message: "Cart item updated successfully",
            data: { cart }
        });
    } catch (error) {
        console.error('Update cart item error:', error);
        res.status(500).json({ 
            success: false, 
            message: "Internal server error" 
        });
    }
};

// Remove Cart Item
const removeFromCart = async (req, res) => {
    try {
        const { itemId } = req.params;

        const cart = await Cart.findOne({ user: req.user.userId });
        if (!cart) {
            return res.status(404).json({ 
                success: false, 
                message: "Cart not found" 
            });
        }

        cart.items.pull(itemId);
        await cart.save();
        await cart.populate('items.product', 'name images price inventory');

        res.json({
            success: true,
            message: "Item removed from cart successfully",
            data: { cart }
        });
    } catch (error) {
        console.error('Remove from cart error:', error);
        res.status(500).json({ 
            success: false, 
            message: "Internal server error" 
        });
    }
};

// Clear Cart
const clearCart = async (req, res) => {
    try {
        const cart = await Cart.findOne({ user: req.user.userId });
        if (!cart) {
            return res.status(404).json({ 
                success: false, 
                message: "Cart not found" 
            });
        }

        cart.items = [];
        await cart.save();

        res.json({
            success: true,
            message: "Cart cleared successfully",
            data: { cart }
        });
    } catch (error) {
        console.error('Clear cart error:', error);
        res.status(500).json({ 
            success: false, 
            message: "Internal server error" 
        });
    }
};

// Apply Coupon
const applyCoupon = async (req, res) => {
    try {
        const { couponCode } = req.body;

        // Simple coupon validation (in real app, this would be in a Coupon model)
        const validCoupons = {
            'WELCOME10': { discount: 10, discountType: 'percentage' },
            'SAVE20': { discount: 20, discountType: 'percentage' },
            'FLAT50': { discount: 50, discountType: 'fixed' }
        };

        const coupon = validCoupons[couponCode];
        if (!coupon) {
            return res.status(400).json({ 
                success: false, 
                message: "Invalid coupon code" 
            });
        }

        const cart = await Cart.findOne({ user: req.user.userId });
        if (!cart) {
            return res.status(404).json({ 
                success: false, 
                message: "Cart not found" 
            });
        }

        cart.appliedCoupon = {
            code: couponCode,
            discount: coupon.discount,
            discountType: coupon.discountType
        };

        await cart.save();
        await cart.populate('items.product', 'name images price inventory');

        res.json({
            success: true,
            message: "Coupon applied successfully",
            data: { cart }
        });
    } catch (error) {
        console.error('Apply coupon error:', error);
        res.status(500).json({ 
            success: false, 
            message: "Internal server error" 
        });
    }
};

// Remove Coupon
const removeCoupon = async (req, res) => {
    try {
        const cart = await Cart.findOne({ user: req.user.userId });
        if (!cart) {
            return res.status(404).json({ 
                success: false, 
                message: "Cart not found" 
            });
        }

        cart.appliedCoupon = undefined;
        await cart.save();
        await cart.populate('items.product', 'name images price inventory');

        res.json({
            success: true,
            message: "Coupon removed successfully",
            data: { cart }
        });
    } catch (error) {
        console.error('Remove coupon error:', error);
        res.status(500).json({ 
            success: false, 
            message: "Internal server error" 
        });
    }
};

module.exports = {
    getCart,
    addToCart,
    updateCartItem,
    removeFromCart,
    clearCart,
    applyCoupon,
    removeCoupon
};
