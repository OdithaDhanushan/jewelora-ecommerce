const mongoose = require('mongoose');
const Product = require('./Models/ProductModel');

async function testProducts() {
    try {
        // Connect to MongoDB
        await mongoose.connect('mongodb+srv://sahan:9Lx17mziHY6BaP06@cluster0.ih4jabk.mongodb.net/');
        console.log('Connected to MongoDB');

        // Find products
        const products = await Product.find({});
        console.log(`Found ${products.length} products:`);
        
        products.forEach(product => {
            console.log(`- ${product.name} (${product.category}) - $${product.price}`);
        });

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

testProducts();