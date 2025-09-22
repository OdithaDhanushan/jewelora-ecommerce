const Order = require("../Models/OrderModel");
const Cart = require("../Models/CartModel");
const Product = require("../Models/ProductModel");
const Payment = require("../Models/PaymentModel");

// Create Order
const createOrder = async (req, res) => {
    try {
        console.log('Creating order for user:', req.user.userId);
        console.log('Request body:', req.body);
        
        const { 
            shippingAddress, 
            billingAddress, 
            paymentMethod, 
            notes 
        } = req.body;

        // Get user's cart
        console.log('Fetching cart for user:', req.user.userId);
        const cart = await Cart.findOne({ user: req.user.userId });
        
        if (!cart || cart.items.length === 0) {
            console.log('Cart is empty or not found for user:', req.user.userId);
            return res.status(400).json({ 
                success: false, 
                message: "Cart is empty" 
            });
        }

        console.log('Cart found with', cart.items.length, 'items');
        
        // Populate cart items with product details
        try {
            await cart.populate('items.product');
            console.log('Cart items populated successfully');
            
            // Check if all products exist and validate data
            for (const item of cart.items) {
                if (!item.product) {
                    console.error('Product not found for cart item:', item._id);
                    return res.status(400).json({ 
                        success: false, 
                        message: "Some items in your cart are no longer available. Please refresh your cart." 
                    });
                }
                
                // Ensure item has valid price and quantity
                if (!item.price || item.price <= 0) {
                    console.error('Invalid item price:', item.price, 'for item:', item._id);
                    return res.status(400).json({ 
                        success: false, 
                        message: "Invalid item data in cart. Please refresh your cart." 
                    });
                }
                
                if (!item.quantity || item.quantity <= 0) {
                    console.error('Invalid item quantity:', item.quantity, 'for item:', item._id);
                    return res.status(400).json({ 
                        success: false, 
                        message: "Invalid item quantity in cart. Please refresh your cart." 
                    });
                }
            }
        } catch (populateError) {
            console.error('Error populating cart items:', populateError);
            return res.status(400).json({ 
                success: false, 
                message: "Invalid items in cart. Please refresh your cart." 
            });
        }

        // Calculate totals
        let subtotal = 0;
        const orderItems = [];

        for (const item of cart.items) {
            const itemPrice = parseFloat(item.price) || 0;
            const itemQuantity = parseInt(item.quantity) || 0;
            const itemTotal = itemPrice * itemQuantity;
            subtotal += itemTotal;

            orderItems.push({
                product: item.product._id,
                quantity: itemQuantity,
                price: itemPrice,
                customization: item.customization
            });
        }

        console.log('Calculated subtotal:', subtotal);
        
        // Validate subtotal
        if (isNaN(subtotal) || subtotal <= 0) {
            console.error('Invalid subtotal calculation:', subtotal);
            return res.status(400).json({
                success: false,
                message: "Invalid order subtotal calculation"
            });
        }

        // Apply coupon discount
        let discount = 0;
        if (cart.appliedCoupon && cart.appliedCoupon.discount) {
            if (cart.appliedCoupon.discountType === 'percentage') {
                discount = (subtotal * cart.appliedCoupon.discount) / 100;
            } else {
                discount = cart.appliedCoupon.discount;
            }
        }

        const tax = subtotal * 0.08; // 8% tax
        const shipping = subtotal > 100 ? 0 : 15; // Free shipping over $100
        const total = Math.max(0, subtotal + tax + shipping - discount); // Ensure total is never negative
        
        // Validate total calculation
        if (isNaN(total) || total <= 0) {
            console.error('Invalid total calculation:', { subtotal, tax, shipping, discount, total });
            return res.status(400).json({
                success: false,
                message: "Invalid order total calculation"
            });
        }

        console.log('Order totals - Subtotal:', subtotal, 'Tax:', tax, 'Shipping:', shipping, 'Discount:', discount, 'Total:', total);

        // Ensure billing address is set
        const finalBillingAddress = billingAddress || shippingAddress;
        console.log('Shipping address:', shippingAddress);
        console.log('Billing address:', finalBillingAddress);

        // Validate required fields
        if (!shippingAddress || !shippingAddress.street || !shippingAddress.city || !shippingAddress.state || !shippingAddress.zipCode || !shippingAddress.country) {
            console.log('Invalid shipping address:', shippingAddress);
            return res.status(400).json({
                success: false,
                message: "Valid shipping address is required"
            });
        }

        if (!paymentMethod) {
            console.log('Payment method is required');
            return res.status(400).json({
                success: false,
                message: "Payment method is required"
            });
        }

        // Create order
        console.log('Creating order object...');
        const order = new Order({
            user: req.user.userId,
            items: orderItems,
            subtotal,
            tax,
            shipping,
            discount,
            total,
            totalAmount: total, // Add totalAmount for frontend compatibility
            paymentMethod,
            shippingAddress,
            billingAddress: finalBillingAddress,
            notes
        });

        console.log('Saving order to database...');
        await order.save();
        console.log('Order saved successfully with ID:', order._id);

        // Update product inventory
        for (const item of cart.items) {
            try {
                const product = await Product.findById(item.product._id);
                if (product) {
                    // Update inventory quantity
                    if (product.inventory) {
                        product.inventory.quantity -= item.quantity;
                        if (product.inventory.quantity < 0) {
                            product.inventory.quantity = 0;
                        }
                    }
                    
                    // Also update stock field for compatibility
                    product.stock = product.inventory?.quantity || 0;
                    
                    await product.save();
                }
            } catch (inventoryError) {
                console.error('Error updating inventory for product:', item.product._id, inventoryError);
                // Continue with order creation even if inventory update fails
            }
        }

        // Clear cart using findOneAndUpdate to avoid version conflicts
        try {
            await Cart.findOneAndUpdate(
                { _id: cart._id },
                { 
                    $set: { 
                        items: [], 
                        appliedCoupon: null,
                        updatedAt: new Date()
                    } 
                },
                { new: true }
            );
            console.log('Cart cleared successfully');
        } catch (clearCartError) {
            console.error('Error clearing cart:', clearCartError);
            // Continue with order creation even if cart clearing fails
        }

        // Populate order for response
        await order.populate('items.product', 'name images');

        res.status(201).json({
            success: true,
            message: "Order created successfully. Please proceed to payment.",
            data: { 
                order,
                nextStep: "payment",
                paymentRequired: true
            }
        });
    } catch (error) {
        console.error('Create order error:', error);
        console.error('Error stack:', error.stack);
        console.error('Error message:', error.message);
        
        // More specific error messages based on error type
        let errorMessage = "Internal server error";
        if (error.name === 'ValidationError') {
            errorMessage = `Validation error: ${error.message}`;
        } else if (error.name === 'CastError') {
            errorMessage = `Invalid data format: ${error.message}`;
        } else if (error.code === 11000) {
            errorMessage = "Duplicate order number. Please try again.";
        }
        
        res.status(500).json({ 
            success: false, 
            message: errorMessage,
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// Get User Orders
const getUserOrders = async (req, res) => {
    try {
        const { status, page = 1, limit = 10 } = req.query;

        let filter = { user: req.user.userId };
        if (status) {
            filter.status = status;
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const orders = await Order.find(filter)
            .populate('items.product', 'name images')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        const totalOrders = await Order.countDocuments(filter);

        res.json({
            success: true,
            data: {
                orders,
                pagination: {
                    currentPage: parseInt(page),
                    totalPages: Math.ceil(totalOrders / parseInt(limit)),
                    totalOrders,
                    hasNext: skip + orders.length < totalOrders,
                    hasPrev: parseInt(page) > 1
                }
            }
        });
    } catch (error) {
        console.error('Get user orders error:', error);
        res.status(500).json({ 
            success: false, 
            message: "Internal server error" 
        });
    }
};

// Get Single Order
const getOrder = async (req, res) => {
    try {
        const order = await Order.findOne({ 
            _id: req.params.id, 
            user: req.user.userId 
        })
        .populate('items.product', 'name images price');

        if (!order) {
            return res.status(404).json({ 
                success: false, 
                message: "Order not found" 
            });
        }

        res.json({
            success: true,
            data: { order }
        });
    } catch (error) {
        console.error('Get order error:', error);
        res.status(500).json({ 
            success: false, 
            message: "Internal server error" 
        });
    }
};

// Update Order Status
const updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const { id } = req.params;

        const validStatuses = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ 
                success: false, 
                message: "Invalid status" 
            });
        }

        const order = await Order.findOne({ 
            _id: id, 
            user: req.user.userId 
        });

        if (!order) {
            return res.status(404).json({ 
                success: false, 
                message: "Order not found" 
            });
        }

        // Check if order can be cancelled
        if (status === 'cancelled' && !['pending', 'confirmed'].includes(order.status)) {
            return res.status(400).json({ 
                success: false, 
                message: "Order cannot be cancelled at this stage" 
            });
        }

        order.status = status;
        await order.save();

        res.json({
            success: true,
            message: "Order status updated successfully",
            data: { order }
        });
    } catch (error) {
        console.error('Update order status error:', error);
        res.status(500).json({ 
            success: false, 
            message: "Internal server error" 
        });
    }
};

// Request Return/Exchange
const requestReturn = async (req, res) => {
    try {
        const { reason } = req.body;
        const { id } = req.params;

        const order = await Order.findOne({ 
            _id: id, 
            user: req.user.userId 
        });

        if (!order) {
            return res.status(404).json({ 
                success: false, 
                message: "Order not found" 
            });
        }

        if (order.status !== 'delivered') {
            return res.status(400).json({ 
                success: false, 
                message: "Return can only be requested for delivered orders" 
            });
        }

        order.refundRequest = {
            requested: true,
            reason,
            status: 'pending',
            requestedAt: new Date()
        };

        await order.save();

        res.json({
            success: true,
            message: "Return request submitted successfully",
            data: { order }
        });
    } catch (error) {
        console.error('Request return error:', error);
        res.status(500).json({ 
            success: false, 
            message: "Internal server error" 
        });
    }
};

// Track Order
const trackOrder = async (req, res) => {
    try {
        const { orderNumber } = req.params;

        const order = await Order.findOne({ 
            orderNumber, 
            user: req.user.userId 
        })
        .populate('items.product', 'name images');

        if (!order) {
            return res.status(404).json({ 
                success: false, 
                message: "Order not found" 
            });
        }

        // Mock tracking information (in real app, this would integrate with shipping providers)
        const trackingInfo = {
            status: order.status,
            estimatedDelivery: order.trackingInfo.estimatedDelivery,
            trackingNumber: order.trackingInfo.trackingNumber,
            carrier: order.trackingInfo.carrier,
            timeline: [
                {
                    status: 'pending',
                    date: order.createdAt,
                    description: 'Order placed'
                },
                ...(order.status !== 'pending' ? [{
                    status: 'confirmed',
                    date: order.updatedAt,
                    description: 'Order confirmed'
                }] : []),
                ...(order.status === 'shipped' || order.status === 'delivered' ? [{
                    status: 'shipped',
                    date: order.updatedAt,
                    description: 'Order shipped'
                }] : []),
                ...(order.status === 'delivered' ? [{
                    status: 'delivered',
                    date: order.updatedAt,
                    description: 'Order delivered'
                }] : [])
            ]
        };

        res.json({
            success: true,
            data: { order, trackingInfo }
        });
    } catch (error) {
        console.error('Track order error:', error);
        res.status(500).json({ 
            success: false, 
            message: "Internal server error" 
        });
    }
};

// Get User Payment History
const getUserPaymentHistory = async (req, res) => {
    try {
        const { page = 1, limit = 10 } = req.query;
        const skip = (parseInt(page) - 1) * parseInt(limit);

        const payments = await Payment.find({ user: req.user.userId })
            .populate('order', 'orderNumber total status')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        const totalPayments = await Payment.countDocuments({ user: req.user.userId });

        res.json({
            success: true,
            data: {
                payments,
                pagination: {
                    currentPage: parseInt(page),
                    totalPages: Math.ceil(totalPayments / parseInt(limit)),
                    totalPayments,
                    hasNext: skip + payments.length < totalPayments,
                    hasPrev: parseInt(page) > 1
                }
            }
        });
    } catch (error) {
        console.error('Get payment history error:', error);
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

// Create Order from Payment Success
const createOrderFromPayment = async (req, res) => {
    try {
        const { paymentIntentId, orderId, paymentData } = req.body;

        // Find the existing order
        const order = await Order.findById(orderId).populate('items.product');

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        if (order.user.toString() !== req.user.userId) {
            return res.status(403).json({
                success: false,
                message: "Unauthorized access to order"
            });
        }

        // Update order with payment information
        order.paymentStatus = 'paid';
        order.status = 'confirmed';
        order.paymentIntentId = paymentIntentId;
        order.paymentDate = new Date();

        // Update product inventory
        for (const item of order.items) {
            const product = await Product.findById(item.product._id);
            if (product && product.inventory) {
                product.inventory.quantity -= item.quantity;
                if (product.inventory.quantity < 0) {
                    product.inventory.quantity = 0;
                }
                product.inventory.status = product.inventory.quantity > 0 ? 'in_stock' : 'out_of_stock';
                await product.save();
            }
        }

        // Clear user's cart after successful order
        await Cart.findOneAndDelete({ user: req.user.userId });

        await order.save();

        res.json({
            success: true,
            message: "Order confirmed successfully",
            data: {
                order: order,
                paymentStatus: 'paid'
            }
        });

    } catch (error) {
        console.error("Create order from payment error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to confirm order"
        });
    }
};

module.exports = {
    createOrder,
    getUserOrders,
    getOrder,
    updateOrderStatus,
    requestReturn,
    trackOrder,
    getUserPaymentHistory,
    createOrderFromPayment
};
