# Admin Panel Setup Guide

## Overview
The admin panel has been successfully implemented for the Jwelora jewelry e-commerce application. This guide provides information about the admin functionality and how to access it.

## Admin Features

### 🔐 Authentication
- Admin users have a separate role (`admin`) in the system
- Admin login uses the same login form as regular users
- Automatic redirection to admin dashboard upon login
- Protected routes that require admin privileges

### 📊 Admin Dashboard
- **Overview Statistics**: Total users, products, orders, and revenue
- **Quick Actions**: Direct links to manage products, orders, users, and analytics
- **Recent Orders**: Latest 5 orders with details
- **Top Products**: Best-selling products with sales numbers

### 👥 User Management
- View all registered users
- Search and filter users
- View detailed user information
- Activate/deactivate user accounts
- Delete user accounts (admin accounts are protected)

### 💍 Product Management
- View all products in the store
- Add new products with images, descriptions, and pricing
- Edit existing product information
- Manage product inventory (stock levels)
- Activate/deactivate products
- Delete products

### 📦 Order Management
- View all customer orders
- Filter orders by status (pending, processing, shipped, delivered, cancelled)
- Update order status
- View detailed order information including customer details and items
- Track order fulfillment

### 📈 Analytics Dashboard
- Sales trends and revenue statistics
- User growth analytics
- Top-performing products
- Order statistics and insights
- Key performance indicators

## Admin Login Credentials

**Default Admin Account:**
- **Email**: `admin@jwelora.com`
- **Password**: `admin123`

## How to Access Admin Panel

1. **Login**: Go to the login page and use the admin credentials above
2. **Automatic Redirect**: After successful login, you'll be automatically redirected to `/admin`
3. **Navigation**: Use the left sidebar to navigate between different admin sections

## Admin Routes

- `/admin` - Dashboard overview
- `/admin/users` - User management
- `/admin/products` - Product management  
- `/admin/orders` - Order management
- `/admin/analytics` - Analytics and reports

## Security Features

- **Role-based Access Control**: Only users with `admin` role can access admin routes
- **Protected Routes**: All admin routes are protected by authentication middleware
- **Admin Middleware**: Additional middleware ensures only admin users can access admin functionality
- **Token-based Authentication**: Secure JWT tokens for session management

## Technical Implementation

### Backend
- **Admin Routes**: `BACKEND/Routes/AdminRoutes.js`
- **Admin Controller**: `BACKEND/Controllers/AdminController.js`
- **Admin Middleware**: `BACKEND/middleware/auth.js` (includes `adminAuth`)
- **User Model**: Updated with `role` and `isActive` fields

### Frontend
- **Admin Components**: Located in `frontend/src/Components/Admin/`
- **Admin Dashboard**: `AdminDashboard.js`
- **User Management**: `UserManagement.js`
- **Product Management**: `ProductManagement.js`
- **Order Management**: `OrderManagement.js`
- **Analytics**: `Analytics.js`
- **Admin Navigation**: `AdminNav.js`
- **Shared Styles**: `AdminComponents.css`

## Creating Additional Admin Users

To create additional admin users, you can either:

1. **Use the existing script**: Run `node BACKEND/create-admin.js` (modify the email/password in the script)
2. **Create through registration**: Register a new user and manually update their role to `admin` in the database
3. **Add admin creation endpoint**: Implement an admin creation endpoint (recommended for production)

## Production Considerations

1. **Change Default Credentials**: Update the default admin password before deployment
2. **Environment Variables**: Use environment variables for sensitive configuration
3. **Admin Creation**: Implement secure admin user creation process
4. **Audit Logging**: Consider adding audit logs for admin actions
5. **Rate Limiting**: Implement rate limiting for admin endpoints
6. **Two-Factor Authentication**: Consider adding 2FA for admin accounts

## Troubleshooting

### Admin Login Issues
- Ensure the user has `role: 'admin'` in the database
- Check that the user account is active (`isActive: true`)
- Verify JWT token is being stored correctly

### Access Denied Errors
- Confirm the user is authenticated (valid JWT token)
- Verify the user has admin role
- Check that admin middleware is properly configured

### Database Connection Issues
- Ensure MongoDB connection string is correct
- Check that all required models are properly imported
- Verify database permissions for admin operations

## Support

For technical support or questions about the admin panel implementation, please refer to the code documentation in the respective component files.