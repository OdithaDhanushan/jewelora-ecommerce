const mongoose = require("mongoose");
const axios = require("axios");
const User = require("./Models/UserModel");
const Product = require("./Models/ProductModel");
const Cart = require("./Models/CartModel");
const Order = require("./Models/OrderModel");
const Review = require("./Models/ReviewModel");
const Wishlist = require("./Models/WishlistModel");

// Test configuration
const API_BASE_URL = "http://localhost:3000/api";
let testUser = null;
let testProduct = null;
let authToken = null;

// Test functions
const testUserRegistration = async () => {
    console.log("🧪 Testing User Registration...");
    
    try {
        const response = await axios.post(`${API_BASE_URL}/auth/register`, {
            firstName: "Test",
            lastName: "User",
            email: "testuser@example.com",
            password: "testpassword123",
            phone: "1234567890"
        });

        if (response.data.success) {
            console.log("✅ User registration successful");
            return response.data.data.user;
        } else {
            console.log("❌ User registration failed:", response.data.message);
            return null;
        }
    } catch (error) {
        console.log("❌ User registration error:", error.response?.data?.message || error.message);
        return null;
    }
};

const testUserLogin = async () => {
    console.log("🧪 Testing User Login...");
    
    try {
        const response = await axios.post(`${API_BASE_URL}/auth/login`, {
            email: "testuser@example.com",
            password: "testpassword123"
        });

        if (response.data.success) {
            console.log("✅ User login successful");
            authToken = response.data.data.token;
            return response.data.data.user;
        } else {
            console.log("❌ User login failed:", response.data.message);
            return null;
        }
    } catch (error) {
        console.log("❌ User login error:", error.response?.data?.message || error.message);
        return null;
    }
};

const testProductCreation = async () => {
    console.log("🧪 Testing Product Creation...");
    
    try {
        const productData = {
            name: "Test Diamond Ring",
            description: "A beautiful test diamond ring for testing purposes",
            category: "rings",
            price: 1500,
            images: ["https://via.placeholder.com/300x300?text=Test+Ring"],
            inventory: {
                quantity: 10,
                lowStockThreshold: 2
            },
            isActive: true
        };

        const product = new Product(productData);
        await product.save();
        
        console.log("✅ Product created successfully");
        return product;
    } catch (error) {
        console.log("❌ Product creation error:", error.message);
        return null;
    }
};

const testAddToCart = async () => {
    console.log("🧪 Testing Add to Cart...");
    
    try {
        const response = await axios.post(
            `${API_BASE_URL}/cart/add`,
            {
                productId: testProduct._id,
                quantity: 2
            },
            {
                headers: { Authorization: `Bearer ${authToken}` }
            }
        );

        if (response.data.success) {
            console.log("✅ Add to cart successful");
            return response.data.data.cart;
        } else {
            console.log("❌ Add to cart failed:", response.data.message);
            return null;
        }
    } catch (error) {
        console.log("❌ Add to cart error:", error.response?.data?.message || error.message);
        return null;
    }
};

const testOrderCreation = async () => {
    console.log("🧪 Testing Order Creation...");
    
    try {
        const response = await axios.post(
            `${API_BASE_URL}/orders`,
            {
                shippingAddress: {
                    type: 'home',
                    street: '123 Test St',
                    city: 'Test City',
                    state: 'TS',
                    zipCode: '12345',
                    country: 'US'
                },
                paymentMethod: 'card'
            },
            {
                headers: { Authorization: `Bearer ${authToken}` }
            }
        );

        if (response.data.success) {
            console.log("✅ Order creation successful");
            return response.data.data.order;
        } else {
            console.log("❌ Order creation failed:", response.data.message);
            return null;
        }
    } catch (error) {
        console.log("❌ Order creation error:", error.response?.data?.message || error.message);
        return null;
    }
};

const testAddToWishlist = async () => {
    console.log("🧪 Testing Add to Wishlist...");
    
    try {
        const response = await axios.post(
            `${API_BASE_URL}/wishlist/add`,
            {
                productId: testProduct._id
            },
            {
                headers: { Authorization: `Bearer ${authToken}` }
            }
        );

        if (response.data.success) {
            console.log("✅ Add to wishlist successful");
            return response.data.data.wishlist;
        } else {
            console.log("❌ Add to wishlist failed:", response.data.message);
            return null;
        }
    } catch (error) {
        console.log("❌ Add to wishlist error:", error.response?.data?.message || error.message);
        return null;
    }
};

const testReviewCreation = async () => {
    console.log("🧪 Testing Review Creation...");
    
    try {
        const response = await axios.post(
            `${API_BASE_URL}/reviews`,
            {
                productId: testProduct._id,
                rating: 5,
                title: "Excellent Product!",
                comment: "This is a great test product. Highly recommended!"
            },
            {
                headers: { Authorization: `Bearer ${authToken}` }
            }
        );

        if (response.data.success) {
            console.log("✅ Review creation successful");
            return response.data.data.review;
        } else {
            console.log("❌ Review creation failed:", response.data.message);
            return null;
        }
    } catch (error) {
        console.log("❌ Review creation error:", error.response?.data?.message || error.message);
        return null;
    }
};

const testAdminLogin = async () => {
    console.log("🧪 Testing Admin Login...");
    
    try {
        const response = await axios.post(`${API_BASE_URL}/auth/login`, {
            email: "admin@jwelora.com",
            password: "admin123"
        });

        if (response.data.success && response.data.data.user.role === 'admin') {
            console.log("✅ Admin login successful");
            return response.data.data.user;
        } else {
            console.log("❌ Admin login failed:", response.data.message);
            return null;
        }
    } catch (error) {
        console.log("❌ Admin login error:", error.response?.data?.message || error.message);
        return null;
    }
};

const testAdminDashboard = async () => {
    console.log("🧪 Testing Admin Dashboard...");
    
    try {
        const adminResponse = await axios.post(`${API_BASE_URL}/auth/login`, {
            email: "admin@jewelora.com",
            password: "admin123"
        });

        if (!adminResponse.data.success) {
            console.log("❌ Admin login failed for dashboard test");
            return false;
        }

        const adminToken = adminResponse.data.data.token;

        // Test admin dashboard stats
        const response = await axios.get(
            `${API_BASE_URL}/admin/dashboard-stats`,
            {
                headers: { Authorization: `Bearer ${adminToken}` }
            }
        );

        if (response.data.success) {
            console.log("✅ Admin dashboard stats successful");
            console.log("📊 Dashboard Stats:", response.data.data);
            return true;
        } else {
            console.log("❌ Admin dashboard stats failed:", response.data.message);
            return false;
        }
    } catch (error) {
        console.log("❌ Admin dashboard error:", error.response?.data?.message || error.message);
        return false;
    }
};

const cleanupTestData = async () => {
    console.log("🧹 Cleaning up test data...");
    
    try {
        // Remove test user
        await User.findOneAndDelete({ email: "testuser@example.com" });
        
        // Remove test product
        if (testProduct) {
            await Product.findByIdAndDelete(testProduct._id);
        }
        
        // Remove test cart
        if (testUser) {
            await Cart.findOneAndDelete({ user: testUser._id });
        }
        
        // Remove test orders
        if (testUser) {
            await Order.deleteMany({ user: testUser._id });
        }
        
        // Remove test wishlist items
        if (testUser) {
            await Wishlist.deleteMany({ user: testUser._id });
        }
        
        // Remove test reviews
        if (testUser) {
            await Review.deleteMany({ user: testUser._id });
        }
        
        console.log("✅ Test data cleanup completed");
    } catch (error) {
        console.log("❌ Cleanup error:", error.message);
    }
};

// Main test runner
const runCompleteSystemTest = async () => {
    console.log("🚀 Starting Complete System Test...\n");
    
    try {
        // Connect to MongoDB
        console.log("📡 Connecting to MongoDB...");
        await mongoose.connect("mongodb+srv://sahan:9Lx17mziHY6BaP06@cluster0.ih4jabk.mongodb.net/");
        console.log("✅ Connected to MongoDB\n");

        // Test 1: User Registration
        testUser = await testUserRegistration();
        if (!testUser) {
            console.log("❌ User registration failed, stopping tests");
            return;
        }
        console.log();

        // Test 2: User Login
        const loginUser = await testUserLogin();
        if (!loginUser) {
            console.log("❌ User login failed, stopping tests");
            return;
        }
        console.log();

        // Test 3: Product Creation
        testProduct = await testProductCreation();
        if (!testProduct) {
            console.log("❌ Product creation failed, stopping tests");
            return;
        }
        console.log();

        // Test 4: Add to Cart
        const cart = await testAddToCart();
        if (!cart) {
            console.log("❌ Add to cart failed, stopping tests");
            return;
        }
        console.log();

        // Test 5: Order Creation
        const order = await testOrderCreation();
        if (!order) {
            console.log("❌ Order creation failed, stopping tests");
            return;
        }
        console.log();

        // Test 6: Add to Wishlist
        const wishlist = await testAddToWishlist();
        if (!wishlist) {
            console.log("❌ Add to wishlist failed, stopping tests");
            return;
        }
        console.log();

        // Test 7: Review Creation
        const review = await testReviewCreation();
        if (!review) {
            console.log("❌ Review creation failed, stopping tests");
            return;
        }
        console.log();

        // Test 8: Admin Login
        const admin = await testAdminLogin();
        if (!admin) {
            console.log("❌ Admin login failed, stopping tests");
            return;
        }
        console.log();

        // Test 9: Admin Dashboard
        const adminDashboard = await testAdminDashboard();
        if (!adminDashboard) {
            console.log("❌ Admin dashboard failed, stopping tests");
            return;
        }
        console.log();

        console.log("🎉 ALL TESTS PASSED! System is fully functional!");
        console.log("\n📋 Test Summary:");
        console.log("✅ User Registration");
        console.log("✅ User Login");
        console.log("✅ Product Creation");
        console.log("✅ Add to Cart");
        console.log("✅ Order Creation");
        console.log("✅ Add to Wishlist");
        console.log("✅ Review Creation");
        console.log("✅ Admin Login");
        console.log("✅ Admin Dashboard");
        console.log("\n🚀 Your e-commerce system is ready for production!");

    } catch (error) {
        console.error("❌ Test suite error:", error.message);
    } finally {
        // Cleanup test data
        await cleanupTestData();
        
        // Disconnect from MongoDB
        await mongoose.disconnect();
        console.log("\n📡 Disconnected from MongoDB");
        process.exit(0);
    }
};

// Run the tests
runCompleteSystemTest();
