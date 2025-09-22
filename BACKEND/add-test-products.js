const mongoose = require("mongoose");
const Product = require("./Models/ProductModel");

// Test products to add
const testProducts = [
    {
        name: "Diamond Engagement Ring",
        description: "Beautiful diamond engagement ring with 1 carat center stone",
        category: "rings",
        price: 2500,
        images: ["https://via.placeholder.com/300x300?text=Diamond+Ring"],
        inventory: {
            quantity: 10,
            lowStockThreshold: 2
        },
        isActive: true
    },
    {
        name: "Gold Pearl Necklace",
        description: "Elegant gold necklace with freshwater pearls",
        category: "necklaces",
        price: 850,
        images: ["https://via.placeholder.com/300x300?text=Pearl+Necklace"],
        inventory: {
            quantity: 15,
            lowStockThreshold: 3
        },
        isActive: true
    },
    {
        name: "Silver Bracelet",
        description: "Classic silver bracelet with intricate design",
        category: "bracelets",
        price: 320,
        images: ["https://via.placeholder.com/300x300?text=Silver+Bracelet"],
        inventory: {
            quantity: 20,
            lowStockThreshold: 5
        },
        isActive: true
    },
    {
        name: "Ruby Earrings",
        description: "Stunning ruby earrings in 14k gold",
        category: "earrings",
        price: 1200,
        images: ["https://via.placeholder.com/300x300?text=Ruby+Earrings"],
        inventory: {
            quantity: 8,
            lowStockThreshold: 2
        },
        isActive: true
    }
];

// Add test products to database
const addTestProducts = async () => {
    try {
        console.log("Connecting to MongoDB...");
        await mongoose.connect("mongodb+srv://sahan:9Lx17mziHY6BaP06@cluster0.ih4jabk.mongodb.net/");
        console.log("Connected to MongoDB");

        // Check if products already exist
        const existingProducts = await Product.countDocuments();
        if (existingProducts > 0) {
            console.log(`Found ${existingProducts} existing products. Skipping test product creation.`);
            process.exit(0);
        }

        console.log("Adding test products...");
        for (const productData of testProducts) {
            const product = new Product(productData);
            await product.save();
            console.log(`Added product: ${product.name}`);
        }

        console.log("Test products added successfully!");
        
    } catch (error) {
        console.error("Error adding test products:", error);
    } finally {
        await mongoose.disconnect();
        console.log("Disconnected from MongoDB");
        process.exit(0);
    }
};

// Run the script
addTestProducts();
