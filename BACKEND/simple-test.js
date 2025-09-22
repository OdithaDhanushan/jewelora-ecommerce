const mongoose = require("mongoose");
const User = require("./Models/UserModel");
const Product = require("./Models/ProductModel");
const Cart = require("./Models/CartModel");
const Order = require("./Models/OrderModel");

const simpleTest = async () => {
    try {
        console.log("Connecting to MongoDB...");
        await mongoose.connect("mongodb+srv://sahan:9Lx17mziHY6BaP06@cluster0.ih4jabk.mongodb.net/");
        console.log("Connected to MongoDB");

        // Create a test user
        const user = new User({
            firstName: "Test",
            lastName: "User",
            email: "testuser@example.com",
            password: "hashedpassword",
            phone: "1234567890",
            isVerified: true
        });
        await user.save();
        console.log("Created test user:", user.email);

        // Create a test product
        const product = new Product({
            name: "Test Diamond Ring",
            description: "A beautiful test diamond ring",
            category: "rings",
            price: 1500,
            images: ["https://via.placeholder.com/300x300"],
            inventory: {
                quantity: 10,
                lowStockThreshold: 2
            },
            isActive: true
        });
        await product.save();
        console.log("Created test product:", product.name, "Price:", product.price);

        // Create a cart with the product
        const cart = new Cart({
            user: user._id,
            items: [{
                product: product._id,
                quantity: 2,
                price: product.price,
                customization: {}
            }]
        });
        await cart.save();
        console.log("Created cart with", cart.items.length, "items");

        // Now test order creation
        console.log("\nTesting order creation...");
        
        // Populate cart items
        await cart.populate('items.product');
        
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
            
            console.log("Item:", itemPrice, "*", itemQuantity, "=", itemTotal);
        }

        console.log("Subtotal:", subtotal);
        
        const tax = subtotal * 0.08;
        const shipping = subtotal > 100 ? 0 : 15;
        const discount = 0;
        const total = Math.max(0, subtotal + tax + shipping - discount);

        console.log("Tax:", tax);
        console.log("Shipping:", shipping);
        console.log("Total:", total);

        // Create order
        const order = new Order({
            user: user._id,
            items: orderItems,
            subtotal,
            tax,
            shipping,
            discount,
            total,
            totalAmount: total,
            paymentMethod: 'card',
            shippingAddress: {
                type: 'home',
                street: '123 Test St',
                city: 'Test City',
                state: 'TS',
                zipCode: '12345',
                country: 'US'
            }
        });

        await order.save();
        console.log("✅ Order created successfully!");
        console.log("Order ID:", order._id);
        console.log("Order Number:", order.orderNumber);
        console.log("Total:", order.totalAmount);

    } catch (error) {
        console.error("❌ Error:", error.message);
        console.error("Stack:", error.stack);
    } finally {
        await mongoose.disconnect();
        console.log("Disconnected from MongoDB");
        process.exit(0);
    }
};

simpleTest();
