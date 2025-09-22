const mongoose = require("mongoose");
const User = require("./Models/UserModel");
const Product = require("./Models/ProductModel");
const Cart = require("./Models/CartModel");

const debugCart = async () => {
    try {
        console.log("Connecting to MongoDB...");
        await mongoose.connect("mongodb+srv://sahan:9Lx17mziHY6BaP06@cluster0.ih4jabk.mongodb.net/");
        console.log("Connected to MongoDB");

        // Get the test user
        const user = await User.findOne({ email: "testuser@example.com" });
        if (!user) {
            console.log("No test user found");
            process.exit(1);
        }

        console.log("Found test user:", user.email);

        // Get the test product
        const product = await Product.findOne({ name: "Test Diamond Ring" });
        if (!product) {
            console.log("No test product found");
            process.exit(1);
        }

        console.log("Found test product:", product.name, "Price:", product.price);

        // Get the cart
        const cart = await Cart.findOne({ user: user._id }).populate('items.product');
        if (!cart) {
            console.log("No cart found");
            process.exit(1);
        }

        console.log("Cart found with", cart.items.length, "items");
        
        for (const item of cart.items) {
            console.log("Cart item:", {
                productId: item.product._id,
                productName: item.product.name,
                productPrice: item.product.price,
                itemPrice: item.price,
                quantity: item.quantity,
                itemTotal: item.price * item.quantity
            });
        }

        // Calculate totals like in the controller
        let subtotal = 0;
        for (const item of cart.items) {
            const itemPrice = parseFloat(item.price) || 0;
            const itemQuantity = parseInt(item.quantity) || 0;
            const itemTotal = itemPrice * itemQuantity;
            subtotal += itemTotal;
            console.log("Item calculation:", itemPrice, "*", itemQuantity, "=", itemTotal);
        }

        console.log("Final subtotal:", subtotal);

        const tax = subtotal * 0.08;
        const shipping = subtotal > 100 ? 0 : 15;
        const discount = 0;
        const total = Math.max(0, subtotal + tax + shipping - discount);

        console.log("Final calculations:");
        console.log("Subtotal:", subtotal);
        console.log("Tax:", tax);
        console.log("Shipping:", shipping);
        console.log("Discount:", discount);
        console.log("Total:", total);

    } catch (error) {
        console.error("Error:", error);
    } finally {
        await mongoose.disconnect();
        console.log("Disconnected from MongoDB");
        process.exit(0);
    }
};

debugCart();
