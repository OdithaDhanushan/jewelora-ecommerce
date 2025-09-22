const mongoose = require("mongoose");
const Order = require("./Models/OrderModel");
const Cart = require("./Models/CartModel");
const User = require("./Models/UserModel");

const debugCheckout = async () => {
    try {
        console.log("Connecting to MongoDB...");
        await mongoose.connect("mongodb+srv://sahan:9Lx17mziHY6BaP06@cluster0.ih4jabk.mongodb.net/");
        console.log("Connected to MongoDB");

        // Find a user with a cart
        const users = await User.find().limit(5);
        console.log("Found users:", users.map(u => ({ id: u._id, email: u.email, role: u.role })));

        const carts = await Cart.find().populate('user').populate('items.product').limit(3);
        console.log("Found carts:", carts.length);
        
        if (carts.length > 0) {
            const cart = carts[0];
            console.log("Sample cart:", {
                user: cart.user.email,
                items: cart.items.length,
                itemsData: cart.items.map(item => ({
                    product: item.product ? item.product.name : 'No product',
                    quantity: item.quantity,
                    price: item.price
                }))
            });

            // Test order creation data
            const testOrderData = {
                user: cart.user._id,
                items: cart.items.map(item => ({
                    product: item.product._id,
                    quantity: item.quantity,
                    price: item.price,
                    customization: item.customization
                })),
                subtotal: cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0),
                tax: 0,
                shipping: 15,
                discount: 0,
                total: 0,
                totalAmount: 0,
                paymentMethod: 'card',
                shippingAddress: {
                    type: 'home',
                    street: '123 Main St',
                    city: 'New York',
                    state: 'NY',
                    zipCode: '10001',
                    country: 'US'
                }
            };

            // Calculate totals
            testOrderData.total = testOrderData.subtotal + testOrderData.tax + testOrderData.shipping - testOrderData.discount;
            testOrderData.totalAmount = testOrderData.total;

            console.log("Test order data:", testOrderData);

            // Try to create order
            const order = new Order(testOrderData);
            const validationError = order.validateSync();
            
            if (validationError) {
                console.error("Validation errors:", validationError.errors);
            } else {
                console.log("Order validation passed!");
                await order.save();
                console.log("Order created successfully:", order.orderNumber);
            }
        }

    } catch (error) {
        console.error("Error:", error);
    } finally {
        await mongoose.disconnect();
        console.log("Disconnected from MongoDB");
    }
};

debugCheckout();
