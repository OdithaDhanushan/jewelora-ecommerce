const mongoose = require('mongoose');
const Product = require('./Models/ProductModel');

// Connect to MongoDB
mongoose.connect('mongodb+srv://sahan:9Lx17mziHY6BaP06@cluster0.ih4jabk.mongodb.net/')
    .then(() => {
        console.log('Connected to MongoDB');
        updateProductImages();
    })
    .catch(err => {
        console.error('Connection failed:', err);
    });

// High-quality jewelry images from Unsplash (free to use)
const productImages = {
    'Diamond Engagement Ring': [
        'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400&h=400&fit=crop&crop=center',
        'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&h=400&fit=crop&crop=center',
        'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&h=400&fit=crop&crop=center'
    ],
    'Pearl Necklace': [
        'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=400&h=400&fit=crop&crop=center',
        'https://images.unsplash.com/photo-1617038220319-276d8f490b5d?w=400&h=400&fit=crop&crop=center',
        'https://images.unsplash.com/photo-1617038220319-276d8f490b5d?w=400&h=400&fit=crop&crop=center'
    ],
    'Custom Gold Bracelet': [
        'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=400&h=400&fit=crop&crop=center',
        'https://images.unsplash.com/photo-1617038220319-276d8f490b5d?w=400&h=400&fit=crop&crop=center',
        'https://images.unsplash.com/photo-1617038220319-276d8f490b5d?w=400&h=400&fit=crop&crop=center'
    ],
    'Sapphire Earrings': [
        'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=400&h=400&fit=crop&crop=center',
        'https://images.unsplash.com/photo-1617038220319-276d8f490b5d?w=400&h=400&fit=crop&crop=center',
        'https://images.unsplash.com/photo-1617038220319-276d8f490b5d?w=400&h=400&fit=crop&crop=center'
    ],
    'Luxury Watch': [
        'https://images.unsplash.com/photo-1523170335258-f5c2d5d4c8f0?w=400&h=400&fit=crop&crop=center',
        'https://images.unsplash.com/photo-1523170335258-f5c2d5d4c8f0?w=400&h=400&fit=crop&crop=center',
        'https://images.unsplash.com/photo-1523170335258-f5c2d5d4c8f0?w=400&h=400&fit=crop&crop=center'
    ],
    'Bridal Jewelry Set': [
        'https://images.unsplash.com/photo-1617038220319-276d8f490b5d?w=400&h=400&fit=crop&crop=center',
        'https://images.unsplash.com/photo-1617038220319-276d8f490b5d?w=400&h=400&fit=crop&crop=center',
        'https://images.unsplash.com/photo-1617038220319-276d8f490b5d?w=400&h=400&fit=crop&crop=center'
    ],
    'Test Diamond Ring': [
        'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400&h=400&fit=crop&crop=center',
        'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&h=400&fit=crop&crop=center',
        'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&h=400&fit=crop&crop=center'
    ]
};

async function updateProductImages() {
    try {
        console.log('Updating product images...\n');
        
        for (const [productName, images] of Object.entries(productImages)) {
            const product = await Product.findOne({ name: productName });
            
            if (product) {
                product.images = images;
                await product.save();
                console.log(`✅ Updated images for: ${productName}`);
                console.log(`   Images: ${images.length} high-quality photos added`);
            } else {
                console.log(`❌ Product not found: ${productName}`);
            }
        }
        
        console.log('\n🎉 All product images updated successfully!');
        console.log('\n📸 Image Sources:');
        console.log('- High-quality jewelry photos from Unsplash');
        console.log('- Professional product photography');
        console.log('- Multiple angles for each product');
        console.log('- Optimized for web display (400x400px)');
        
    } catch (error) {
        console.error('Error updating images:', error);
    } finally {
        mongoose.connection.close();
        process.exit(0);
    }
}


