// Load environment variables
require('dotenv').config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const productionScheduler = require("./Utils/ProductionScheduler");

// Import routes
const authRoutes = require("./Routes/AuthRoutes");
const productRoutes = require("./Routes/ProductRoutes");
const cartRoutes = require("./Routes/CartRoutes");
const orderRoutes = require("./Routes/OrderRoutes");
const wishlistRoutes = require("./Routes/WishlistRoutes");
const reviewRoutes = require("./Routes/ReviewRoutes");
const paymentRoutes = require("./Routes/PaymentRoutes");
const notificationRoutes = require("./Routes/NotificationRoutes");
const recentlyViewedRoutes = require("./Routes/RecentlyViewedRoutes");
const adminRoutes = require("./Routes/AdminRoutes");
const orderManagementRoutes = require("./Routes/OrderManagementRoutes");
const offerRoutes = require("./Routes/OfferRoutes");
const feedbackRoutes = require("./Routes/FeedbackRoutes");

const app = express();

// Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cors());

// Health check route
app.get("/api/health", (req, res) => {
    res.json({ status: 'ok' });
});

// Test route
app.get("/", (req, res) => {
    res.json({ 
        message: "Jewelry E-commerce API is running!",
        version: "1.0.0",
        endpoints: {
            auth: "/api/auth",
            products: "/api/products",
            cart: "/api/cart",
            orders: "/api/orders",
            wishlist: "/api/wishlist",
            reviews: "/api/reviews",
            payments: "/api/payments",
            notifications: "/api/notifications",
            admin: "/api/admin",
            offers: "/api/offers",
            feedback: "/api/feedback"
        }
    });
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/wishlist", wishlistRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/recently-viewed", recentlyViewedRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api", orderManagementRoutes);
app.use("/api/offers", offerRoutes);
app.use("/api/feedback", feedbackRoutes);

mongoose.connect("mongodb+srv://sahan:9Lx17mziHY6BaP06@cluster0.ih4jabk.mongodb.net/")
.then(() => {
    console.log("connected to mongoDB");
    
    // Start production scheduler
    productionScheduler.start();
    
    app.listen(3000, () => {
        console.log('Server running on port 3000');
        console.log('Production scheduler started');
    });
})
.catch((err) => {
    console.log("MongoDB connection error:", err);
    // Start server even if MongoDB fails for testing
    app.listen(3000, () => {
        console.log('Server running on port 3000 (MongoDB connection failed)');
    });
});


