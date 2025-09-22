const mongoose = require("mongoose");
const User = require("./Models/UserModel");
const Product = require("./Models/ProductModel");
const Cart = require("./Models/CartModel");
const Order = require("./Models/OrderModel");

// Test order creation
const testOrderCreation = async () => {
    try {
        console.log("Connecting to MongoDB...");
        await mongoose.connect("mongodb+srv://sahan:9Lx17mziHY6BaP06@cluster0.ih4jabk.mongodb.net/");
        console.log("Connected to MongoDB");

        // Get a test user (admin user)
        const user = await User.findOne({ email: "admin@jwelora.com" });
        if (!user) {
            console.log("No admin user found. Please create an admin user first.");
            process.exit(1);
        }

        console.log("Found test user:", user.email);

        // Get a test product
        const product = await Product.findOne();
        if (!product) {
            console.log("No products found. Please add products first.");
            process.exit(1);
        }

        console.log("Found test product:", product.name);

        // Create a test cart
        let cart = await Cart.findOne({ user: user._id });
        if (!cart) {
            cart = new Cart({
                user: user._id,
                items: []
            });
        }

        // Add product to cart
        cart.items = [{
            product: product._id,
            quantity: 1,
            price: product.price,
            customization: {}
        }];

        await cart.save();
        console.log("Created test cart with 1 item");

        // Test order creation
        const shippingAddress = {
            type: 'home',
            street: '123 Main St',
            city: 'New York',
            state: 'NY',
            zipCode: '10001',
            country: 'US'
        };

        const order = new Order({
            user: user._id,
            items: [{
                product: product._id,
                quantity: 1,
                price: product.price,
                customization: {}
            }],
            subtotal: product.price,
            tax: product.price * 0.08,
            shipping: product.price > 100 ? 0 : 15,
            discount: 0,
            total: product.price + (product.price * 0.08) + (product.price > 100 ? 0 : 15),
            totalAmount: product.price + (product.price * 0.08) + (product.price > 100 ? 0 : 15),
            paymentMethod: 'card',
            shippingAddress: shippingAddress,
            billingAddress: shippingAddress
        });

        await order.save();
        console.log("Order created successfully!");
        console.log("Order ID:", order._id);
        console.log("Order Number:", order.orderNumber);
        console.log("Total:", order.totalAmount);

        // Clean up test cart
        await Cart.findByIdAndDelete(cart._id);
        console.log("Test cart cleaned up");

        // Clean up test order
        await Order.findByIdAndDelete(order._id);
        console.log("Test order cleaned up");

    } catch (error) {
        console.error("Error testing order creation:", error);
        console.error("Error stack:", error.stack);
    } finally {
        await mongoose.disconnect();
        console.log("Disconnected from MongoDB");
        process.exit(0);
    }
};

// Run the test
testOrderCreation();
