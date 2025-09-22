import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import './Auth.css';

const AdminLogin = () => {
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const response = await axios.post('http://localhost:3000/api/auth/login', {
                email: formData.email,
                password: formData.password
            });

            if (response.data.success) {
                const { token, user } = response.data.data;
                
                // Check if user is admin
                if (user.role !== 'admin') {
                    toast.error('Access denied. Admin privileges required.');
                    return;
                }

                // Store token and user data
                localStorage.setItem('token', token);
                localStorage.setItem('user', JSON.stringify(user));
                localStorage.setItem('userRole', user.role);

                toast.success('Welcome back, Admin!');
                navigate('/admin');
            }
        } catch (error) {
            console.error('Login error:', error);
            toast.error(error.response?.data?.message || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card admin-login-card">
                <div className="login-header">
                    <div className="admin-icon">👑</div>
                    <h1>Admin Login</h1>
                    <p>Access the Jewelora Admin Dashboard</p>
                </div>

                <form onSubmit={handleSubmit} className="auth-form">
                    <div className="form-group">
                        <label htmlFor="email">Admin Email</label>
                        <input
                            type="email"
                            id="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                            placeholder="admin@jewelora.com"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">Password</label>
                        <input
                            type="password"
                            id="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            required
                            placeholder="Enter admin password"
                        />
                    </div>

                    <button 
                        type="submit" 
                        className="auth-button admin-login-btn"
                        disabled={loading}
                    >
                        {loading ? 'Signing In...' : 'Sign In as Admin'}
                    </button>
                </form>

                <div className="login-footer">
                    <p>Need help? Contact system administrator</p>
                    <div className="login-links">
                        <Link to="/login" className="link">User Login</Link>
                        <Link to="/" className="link">Back to Home</Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminLogin;
