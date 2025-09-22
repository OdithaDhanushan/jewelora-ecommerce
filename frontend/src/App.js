import './App.css';
import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { CartProvider } from './Context/CartContext';

// Components
import Navbar from './Components/Nav/Navbar';
import Home from './Components/Home/Home';
import Login from './Components/Auth/Login';
import AdminLogin from './Components/Auth/AdminLogin';
import Register from './Components/Auth/Register';
import ProductList from './Components/Products/ProductList';
import ProductDetail from './Components/Products/ProductDetail';
import Cart from './Components/Cart/Cart';
import Checkout from './Components/Checkout/Checkout';
import Orders from './Components/Orders/Orders';
import OrderConfirmation from './Components/Orders/OrderConfirmation';
import OrderTracking from './Components/Orders/OrderTracking';
import Wishlist from './Components/Wishlist/Wishlist';
import Profile from './Components/Profile/Profile';
import Reviews from './Components/Reviews/Reviews';
import Dashboard from './Components/Dashboard/Dashboard';
import Customizer from './Components/Customizer/Customizer';
import ContactUs from './Components/ContactUs/ContactUs';
import AboutUs from './Components/AboutUs/AboutUs';
import Promotions from './Components/Promotions/Promotions';
import ButtonCollection from './Components/Common/ButtonCollection';
import ProtectedRoute from './Components/Auth/ProtectedRoute';

// Admin Components
import AdminDashboard from './Components/Admin/AdminDashboard';
import UserManagement from './Components/Admin/UserManagement';
import ProductManagement from './Components/Admin/ProductManagement';
import OrderManagement from './Components/Admin/OrderManagement';
import Analytics from './Components/Admin/Analytics';
import OfferForm from './Components/Offers/OfferForm';
import OfferManagement from './Components/Admin/OfferManagement';
import FeedbackForm from './Components/Feedback/FeedbackForm';
import FeedbackManagement from './Components/Admin/FeedbackManagement';
import NotificationCenter from './Components/Notifications/NotificationCenter';

function App() {
  return (
    <CartProvider>
      <div className="App">
        <Toaster position="top-right" />
        <Navbar />
        <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/admin-login" element={<AdminLogin />} />
        <Route path="/register" element={<Register />} />
        <Route path="/products" element={<ProductList />} />
        <Route path="/products/:id" element={<ProductDetail />} />
        <Route path="/customizer" element={<Customizer />} />
        <Route path="/contact" element={<ContactUs />} />
        <Route path="/about" element={<AboutUs />} />
        <Route path="/promotions" element={<Promotions />} />
        <Route path="/buttons" element={<ButtonCollection />} />
        <Route path="/offers" element={<OfferForm />} />
        <Route path="/feedback" element={<FeedbackForm />} />
        
        {/* Protected Routes */}
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } />
        <Route path="/cart" element={
          <ProtectedRoute>
            <Cart />
          </ProtectedRoute>
        } />
        <Route path="/checkout" element={
          <ProtectedRoute>
            <Checkout />
          </ProtectedRoute>
        } />
        <Route path="/orders" element={
          <ProtectedRoute>
            <Orders />
          </ProtectedRoute>
        } />
        <Route path="/order-confirmation/:orderId" element={
          <ProtectedRoute>
            <OrderConfirmation />
          </ProtectedRoute>
        } />
        <Route path="/orders/tracking/:orderId" element={
          <ProtectedRoute>
            <OrderTracking />
          </ProtectedRoute>
        } />
        <Route path="/wishlist" element={
          <ProtectedRoute>
            <Wishlist />
          </ProtectedRoute>
        } />
        <Route path="/profile" element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        } />
        <Route path="/reviews" element={
          <ProtectedRoute>
            <Reviews />
          </ProtectedRoute>
        } />
        <Route path="/notifications" element={
          <ProtectedRoute>
            <NotificationCenter />
          </ProtectedRoute>
        } />

        {/* Admin Routes */}
        <Route path="/admin" element={
          <ProtectedRoute adminOnly={true}>
            <AdminDashboard />
          </ProtectedRoute>
        } />
        <Route path="/admin/users" element={
          <ProtectedRoute adminOnly={true}>
            <UserManagement />
          </ProtectedRoute>
        } />
        <Route path="/admin/products" element={
          <ProtectedRoute adminOnly={true}>
            <ProductManagement />
          </ProtectedRoute>
        } />
        <Route path="/admin/orders" element={
          <ProtectedRoute adminOnly={true}>
            <OrderManagement />
          </ProtectedRoute>
        } />
        <Route path="/admin/analytics" element={
          <ProtectedRoute adminOnly={true}>
            <Analytics />
          </ProtectedRoute>
        } />
        <Route path="/admin/offers" element={
          <ProtectedRoute adminOnly={true}>
            <OfferManagement />
          </ProtectedRoute>
        } />
        <Route path="/admin/feedback" element={
          <ProtectedRoute adminOnly={true}>
            <FeedbackManagement />
          </ProtectedRoute>
        } />
        </Routes>
      </div>
    </CartProvider>
  );
}

export default App;

