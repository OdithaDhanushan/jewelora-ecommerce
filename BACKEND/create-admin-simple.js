const mongoose = require('mongoose');
const User = require('./Models/UserModel');

// Connect to MongoDB
mongoose.connect("mongodb+srv://sahan:9Lx17mziHY6BaP06@cluster0.ih4jabk.mongodb.net/")
.then(async () => {
    console.log("Connected to MongoDB");
    
    // Check if admin user already exists
    const existingAdmin = await User.findOne({ email: 'admin@jewelora.com' });
    
    if (existingAdmin) {
        console.log("Admin user already exists!");
        console.log("Email: admin@jewelora.com");
        console.log("Role:", existingAdmin.role);
        
        // Update role to admin if not already
        if (existingAdmin.role !== 'admin') {
            existingAdmin.role = 'admin';
            await existingAdmin.save();
            console.log("Updated user role to admin");
        }
        
        await mongoose.disconnect();
        process.exit(0);
    }
    
    // Create admin user
    const adminUser = new User({
        firstName: 'Admin',
        lastName: 'User',
        email: 'admin@jewelora.com',
        password: 'admin123', // This will be hashed by the pre-save middleware
        phone: '+1234567890',
        role: 'admin',
        isVerified: true
    });
    
    await adminUser.save();
    console.log("Admin user created successfully!");
    console.log("Email: admin@jewelora.com");
    console.log("Password: admin123");
    console.log("Role: admin");
    
    await mongoose.disconnect();
    process.exit(0);
})
.catch((err) => {
    console.log("MongoDB connection error:", err);
    process.exit(1);
});