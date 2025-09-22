const mongoose = require('mongoose');
const Product = require('./Models/ProductModel');

// Sample products data
const sampleProducts = [
    {
        name: "Diamond Engagement Ring",
        description: "Beautiful 18k gold engagement ring with 1 carat diamond",
        category: "rings",
        subcategory: "engagement",
        price: 2500,
        originalPrice: 3000,
        images: ["https://example.com/ring1.jpg"],
        materials: [
            { name: "18k Gold", price: 0 },
            { name: "Diamond", price: 500 }
        ],
        gemstones: [
            { name: "Diamond", price: 0 }
        ],
        sizes: [
            { name: "6", available: true },
            { name: "7", available: true },
            { name: "8", available: true }
        ],
        customizationOptions: {
            engraving: true,
            engravingPrice: 50,
            colorOptions: ["White Gold", "Yellow Gold", "Rose Gold"],
            metalOptions: ["18k Gold", "14k Gold", "Platinum"]
        },
        inventory: {
            quantity: 15,
            lowStockThreshold: 5
        },
        ratings: {
            average: 4.8,
            count: 24
        },
        tags: ["engagement", "diamond", "luxury", "bridal"],
        isActive: true,
        isFeatured: true,
        weight: 3.5
    },
    {
        name: "Pearl Necklace",
        description: "Elegant freshwater pearl necklace with silver clasp",
        category: "necklaces",
        subcategory: "formal",
        price: 350,
        originalPrice: 450,
        images: ["https://example.com/necklace1.jpg"],
        materials: [
            { name: "Sterling Silver", price: 0 },
            { name: "Freshwater Pearl", price: 100 }
        ],
        gemstones: [
            { name: "Pearl", price: 0 }
        ],
        sizes: [
            { name: "16 inches", available: true },
            { name: "18 inches", available: true },
            { name: "20 inches", available: true }
        ],
        customizationOptions: {
            engraving: false,
            engravingPrice: 0,
            colorOptions: ["White", "Cream", "Pink"],
            metalOptions: ["Sterling Silver", "14k Gold"]
        },
        inventory: {
            quantity: 8,
            lowStockThreshold: 3
        },
        ratings: {
            average: 4.6,
            count: 18
        },
        tags: ["pearl", "elegant", "formal", "classic"],
        isActive: true,
        isFeatured: false,
        weight: 12.5
    },
    {
        name: "Custom Gold Bracelet",
        description: "Handcrafted gold bracelet with customizable charms",
        category: "bracelets",
        subcategory: "custom",
        price: 800,
        originalPrice: 950,
        images: ["https://example.com/bracelet1.jpg"],
        materials: [
            { name: "14k Gold", price: 0 },
            { name: "Custom Charms", price: 150 }
        ],
        gemstones: [
            { name: "Sapphire", price: 200 },
            { name: "Ruby", price: 250 }
        ],
        sizes: [
            { name: "Small", available: true },
            { name: "Medium", available: true },
            { name: "Large", available: true }
        ],
        customizationOptions: {
            engraving: true,
            engravingPrice: 75,
            colorOptions: ["Yellow Gold", "White Gold", "Rose Gold"],
            metalOptions: ["14k Gold", "18k Gold"]
        },
        inventory: {
            quantity: 12,
            lowStockThreshold: 4
        },
        ratings: {
            average: 4.9,
            count: 31
        },
        tags: ["custom", "bracelet", "gold", "personalized"],
        isActive: true,
        isFeatured: true,
        weight: 8.2
    },
    {
        name: "Sapphire Earrings",
        description: "Stunning blue sapphire earrings in white gold setting",
        category: "earrings",
        subcategory: "gemstone",
        price: 1200,
        originalPrice: 1400,
        images: ["https://example.com/earrings1.jpg"],
        materials: [
            { name: "White Gold", price: 0 },
            { name: "Sapphire", price: 300 }
        ],
        gemstones: [
            { name: "Sapphire", price: 0 },
            { name: "Diamond", price: 150 }
        ],
        sizes: [
            { name: "Standard", available: true }
        ],
        customizationOptions: {
            engraving: false,
            engravingPrice: 0,
            colorOptions: ["Blue", "Pink", "Yellow"],
            metalOptions: ["White Gold", "Yellow Gold", "Platinum"]
        },
        inventory: {
            quantity: 6,
            lowStockThreshold: 2
        },
        ratings: {
            average: 4.7,
            count: 15
        },
        tags: ["sapphire", "earrings", "gemstone", "elegant"],
        isActive: true,
        isFeatured: false,
        weight: 4.1
    },
    {
        name: "Luxury Watch",
        description: "Swiss-made luxury watch with diamond markers",
        category: "watches",
        subcategory: "luxury",
        price: 5500,
        originalPrice: 6200,
        images: ["https://example.com/watch1.jpg"],
        materials: [
            { name: "Stainless Steel", price: 0 },
            { name: "Leather Band", price: 100 }
        ],
        gemstones: [
            { name: "Diamond", price: 400 }
        ],
        sizes: [
            { name: "38mm", available: true },
            { name: "42mm", available: true }
        ],
        customizationOptions: {
            engraving: true,
            engravingPrice: 100,
            colorOptions: ["Silver", "Gold", "Black"],
            metalOptions: ["Stainless Steel", "Gold Plated"]
        },
        inventory: {
            quantity: 3,
            lowStockThreshold: 1
        },
        ratings: {
            average: 4.9,
            count: 8
        },
        tags: ["watch", "luxury", "swiss", "diamond"],
        isActive: true,
        isFeatured: true,
        weight: 95.0
    },
    {
        name: "Bridal Jewelry Set",
        description: "Complete bridal set with necklace, earrings, and bracelet",
        category: "sets",
        subcategory: "bridal",
        price: 1800,
        originalPrice: 2200,
        images: ["https://example.com/set1.jpg"],
        materials: [
            { name: "Sterling Silver", price: 0 },
            { name: "Cubic Zirconia", price: 200 }
        ],
        gemstones: [
            { name: "Cubic Zirconia", price: 0 },
            { name: "Pearl", price: 100 }
        ],
        sizes: [
            { name: "Standard", available: true }
        ],
        customizationOptions: {
            engraving: true,
            engravingPrice: 60,
            colorOptions: ["Silver", "Gold"],
            metalOptions: ["Sterling Silver", "14k Gold"]
        },
        inventory: {
            quantity: 5,
            lowStockThreshold: 2
        },
        ratings: {
            average: 4.8,
            count: 22
        },
        tags: ["bridal", "set", "wedding", "complete"],
        isActive: true,
        isFeatured: true,
        weight: 25.3
    }
];

async function seedProducts() {
    try {
        // Connect to MongoDB (same as backend)
        await mongoose.connect('mongodb+srv://sahan:9Lx17mziHY6BaP06@cluster0.ih4jabk.mongodb.net/', {
            useNewUrlParser: true,
            useUnifiedTopology: true
        });

        console.log('Connected to MongoDB');

        // Clear existing products
        await Product.deleteMany({});
        console.log('Cleared existing products');

        // Insert sample products
        const insertedProducts = await Product.insertMany(sampleProducts);
        console.log(`Inserted ${insertedProducts.length} sample products`);

        console.log('Sample products:');
        insertedProducts.forEach(product => {
            console.log(`- ${product.name} (${product.category}) - $${product.price}`);
        });

        process.exit(0);
    } catch (error) {
        console.error('Error seeding products:', error);
        process.exit(1);
    }
}

seedProducts();