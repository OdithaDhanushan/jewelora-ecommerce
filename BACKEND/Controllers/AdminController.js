const User = require("../Models/UserModel");
const Product = require("../Models/ProductModel");
const Order = require("../Models/OrderModel");
const Cart = require("../Models/CartModel");
const Review = require("../Models/ReviewModel");

// User Management
const getAllUsers = async (req, res) => {
    try {
        const users = await User.find({}).select('-password');
        
        res.json({
            success: true,
            data: { users }
        });
    } catch (error) {
        console.error('Error fetching users:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

const getUserById = async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select('-password');
        
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.json({
            success: true,
            data: { user }
        });
    } catch (error) {
        console.error('Error fetching user:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

const deleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Don't allow deleting admin users
        if (user.role === 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Cannot delete admin users'
            });
        }

        await User.findByIdAndDelete(req.params.id);
        
        res.json({
            success: true,
            message: 'User deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting user:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

const updateUserStatus = async (req, res) => {
    try {
        const { isActive } = req.body;
        const user = await User.findById(req.params.id);
        
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        user.isActive = isActive;
        await user.save();
        
        res.json({
            success: true,
            message: 'User status updated successfully',
            data: { user }
        });
    } catch (error) {
        console.error('Error updating user status:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

// Product Management
const getAllProducts = async (req, res) => {
    try {
        const products = await Product.find({});
        
        res.json({
            success: true,
            data: { products }
        });
    } catch (error) {
        console.error('Error fetching products:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

const getProductById = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        
        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        res.json({
            success: true,
            data: { product }
        });
    } catch (error) {
        console.error('Error fetching product:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

const createProduct = async (req, res) => {
    try {
        const { name, description, price, category, stock, images, isActive } = req.body;

        // Validation
        if (!name || !description || !price || !category || stock === undefined) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required fields'
            });
        }

        const product = new Product({
            name,
            description,
            price,
            category,
            stock,
            images: images || [],
            isActive: isActive !== undefined ? isActive : true
        });

        await product.save();
        
        res.status(201).json({
            success: true,
            message: 'Product created successfully',
            data: { product }
        });
    } catch (error) {
        console.error('Error creating product:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

const updateProduct = async (req, res) => {
    try {
        const { name, description, price, category, stock, images, isActive } = req.body;
        const product = await Product.findById(req.params.id);
        
        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        // Update fields
        if (name) product.name = name;
        if (description) product.description = description;
        if (price) product.price = price;
        if (category) product.category = category;
        if (stock !== undefined) product.stock = stock;
        if (images) product.images = images;
        if (isActive !== undefined) product.isActive = isActive;

        await product.save();
        
        res.json({
            success: true,
            message: 'Product updated successfully',
            data: { product }
        });
    } catch (error) {
        console.error('Error updating product:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

const deleteProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        
        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        await Product.findByIdAndDelete(req.params.id);
        
        res.json({
            success: true,
            message: 'Product deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting product:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

const updateProductStatus = async (req, res) => {
    try {
        const { isActive } = req.body;
        const product = await Product.findById(req.params.id);
        
        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        product.isActive = isActive;
        await product.save();
        
        res.json({
            success: true,
            message: 'Product status updated successfully',
            data: { product }
        });
    } catch (error) {
        console.error('Error updating product status:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

// Order Management
const getAllOrders = async (req, res) => {
    try {
        const orders = await Order.find({})
            .populate('user', 'firstName lastName email')
            .populate('items.product', 'name images price')
            .sort({ createdAt: -1 });
        
        res.json({
            success: true,
            data: { orders }
        });
    } catch (error) {
        console.error('Error fetching orders:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

const getOrderById = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id)
            .populate('user', 'firstName lastName email phone')
            .populate('items.product', 'name images price category');
        
        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        res.json({
            success: true,
            data: { order }
        });
    } catch (error) {
        console.error('Error fetching order:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

const updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
        
        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid status'
            });
        }

        const order = await Order.findById(req.params.id);
        
        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        order.status = status;
        await order.save();
        
        res.json({
            success: true,
            message: 'Order status updated successfully',
            data: { order }
        });
    } catch (error) {
        console.error('Error updating order status:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

// Analytics
const getAnalytics = async (req, res) => {
    try {
        const { range = '30days' } = req.query;
        
        // Calculate date range
        const now = new Date();
        let startDate;
        
        switch (range) {
            case '7days':
                startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                break;
            case '30days':
                startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
                break;
            case '90days':
                startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
                break;
            case '1year':
                startDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
                break;
            default:
                startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        }

        // Get basic counts
        const totalUsers = await User.countDocuments();
        const totalProducts = await Product.countDocuments();
        const totalOrders = await Order.countDocuments();
        
        // Get revenue
        const orders = await Order.find({ status: { $ne: 'cancelled' } });
        const totalRevenue = orders.reduce((sum, order) => sum + order.totalAmount, 0);
        
        // Get recent orders
        const recentOrders = await Order.find({})
            .populate('user', 'firstName lastName email')
            .sort({ createdAt: -1 })
            .limit(5);

        // Mock sales data for demonstration
        const salesData = [];
        for (let i = 6; i >= 0; i--) {
            const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
            salesData.push({
                date: date.toISOString().split('T')[0],
                sales: Math.floor(Math.random() * 5000) + 1000
            });
        }

        // Mock user growth data
        const userGrowth = [
            { month: 'Jan', users: 150 },
            { month: 'Feb', users: 180 },
            { month: 'Mar', users: 220 },
            { month: 'Apr', users: 280 },
            { month: 'May', users: 320 },
            { month: 'Jun', users: 380 }
        ];

        // Mock top products
        const topProducts = [
            { name: 'Diamond Ring', sales: 45, revenue: 45000 },
            { name: 'Gold Necklace', sales: 38, revenue: 38000 },
            { name: 'Silver Bracelet', sales: 32, revenue: 32000 },
            { name: 'Pearl Earrings', sales: 28, revenue: 28000 },
            { name: 'Ruby Pendant', sales: 25, revenue: 25000 }
        ];

        // Calculate revenue stats
        const dailyRevenue = Math.floor(totalRevenue / 30);
        const weeklyRevenue = Math.floor(totalRevenue / 4);
        const monthlyRevenue = totalRevenue;
        const yearlyRevenue = totalRevenue * 12;

        // Order stats
        const orderStats = {
            total: totalOrders,
            pending: await Order.countDocuments({ status: 'pending' }),
            completed: await Order.countDocuments({ status: 'delivered' }),
            cancelled: await Order.countDocuments({ status: 'cancelled' })
        };

        res.json({
            success: true,
            data: {
                salesData,
                userGrowth,
                topProducts,
                revenueStats: {
                    daily: dailyRevenue,
                    weekly: weeklyRevenue,
                    monthly: monthlyRevenue,
                    yearly: yearlyRevenue
                },
                orderStats,
                recentOrders
            }
        });
    } catch (error) {
        console.error('Error fetching analytics:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

const getSalesAnalytics = async (req, res) => {
    try {
        // Mock sales analytics data
        const salesAnalytics = {
            totalSales: 125000,
            averageOrderValue: 250,
            conversionRate: 3.2,
            salesGrowth: 15.5
        };

        res.json({
            success: true,
            data: salesAnalytics
        });
    } catch (error) {
        console.error('Error fetching sales analytics:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

const getUserAnalytics = async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const newUsersThisMonth = await User.countDocuments({
            createdAt: {
                $gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
            }
        });

        // Mock user analytics data
        const userAnalytics = {
            totalUsers,
            newUsersThisMonth,
            userGrowth: 22.5,
            retentionRate: 78.3
        };

        res.json({
            success: true,
            data: userAnalytics
        });
    } catch (error) {
        console.error('Error fetching user analytics:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

module.exports = {
    // User Management
    getAllUsers,
    getUserById,
    deleteUser,
    updateUserStatus,
    
    // Product Management
    getAllProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct,
    updateProductStatus,
    
    // Order Management
    getAllOrders,
    getOrderById,
    updateOrderStatus,
    
    // Analytics
    getAnalytics,
    getSalesAnalytics,
    getUserAnalytics
};
