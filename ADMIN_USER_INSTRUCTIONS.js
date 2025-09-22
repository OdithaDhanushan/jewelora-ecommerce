// Quick Admin User Creation Script
// Run this in MongoDB Compass or MongoDB shell

// 1. Connect to your database: mongodb+srv://sahan:9Lx17mziHY6BaP06@cluster0.ih4jabk.mongodb.net/

// 2. Go to the 'users' collection

// 3. Insert this document:
{
  "firstName": "Admin",
  "lastName": "User", 
  "email": "admin@jewelora.com",
  "password": "$2a$12$LQv3c1yqBw2uVHt.ZHGHQOek3i7.dOWQZPVVYLQOEKUZbLc/P5YUm", // This is 'admin123' hashed
  "phone": "+1234567890",
  "role": "admin",
  "isVerified": true,
  "preferences": {
    "notifications": true,
    "newsletter": true,
    "currency": "USD"
  },
  "addresses": [],
  "createdAt": new Date(),
  "updatedAt": new Date()
}

// OR update an existing user to admin:
// db.users.updateOne(
//   { "email": "your-email@example.com" },
//   { $set: { "role": "admin" } }
// )