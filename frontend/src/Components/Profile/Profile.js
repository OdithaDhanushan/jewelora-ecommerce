import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import ShopButton from '../Common/ShopButton';
import './Profile.css';

const Profile = () => {
    const [activeTab, setActiveTab] = useState('profile');
    const [userInfo, setUserInfo] = useState(null);
    const [paymentHistory, setPaymentHistory] = useState([]);
    const [savedPaymentMethods, setSavedPaymentMethods] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchUserProfile();
        if (activeTab === 'payments') {
            fetchPaymentHistory();
        }
        if (activeTab === 'payment-methods') {
            fetchSavedPaymentMethods();
        }
    }, [activeTab]);

    const fetchUserProfile = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get('http://localhost:3000/api/auth/profile', {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (response.data.success) {
                setUserInfo(response.data.data.user);
            }
        } catch (error) {
            console.error('Error fetching user profile:', error);
            toast.error('Failed to load profile');
        } finally {
            setLoading(false);
        }
    };

    const fetchPaymentHistory = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get('http://localhost:3000/api/payments/history', {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (response.data.success) {
                setPaymentHistory(response.data.data.payments);
            }
        } catch (error) {
            console.error('Error fetching payment history:', error);
            toast.error('Failed to load payment history');
        }
    };

    const fetchSavedPaymentMethods = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get('http://localhost:3000/api/payments/saved-methods', {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (response.data.success) {
                setSavedPaymentMethods(response.data.data.paymentMethods);
            }
        } catch (error) {
            console.error('Error fetching payment methods:', error);
            toast.error('Failed to load payment methods');
        }
    };

    const deletePaymentMethod = async (paymentMethodId) => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.delete(`http://localhost:3000/api/payments/saved-methods/${paymentMethodId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (response.data.success) {
                toast.success('Payment method removed successfully');
                fetchSavedPaymentMethods();
            }
        } catch (error) {
            console.error('Error deleting payment method:', error);
            toast.error('Failed to remove payment method');
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const renderProfileTab = () => (
        <div className="profile-info">
            <h2>Personal Information</h2>
            {userInfo && (
                <div className="user-details">
                    <div className="detail-group">
                        <label>Name:</label>
                        <span>{userInfo.firstName} {userInfo.lastName}</span>
                    </div>
                    <div className="detail-group">
                        <label>Email:</label>
                        <span>{userInfo.email}</span>
                    </div>
                    <div className="detail-group">
                        <label>Phone:</label>
                        <span>{userInfo.phone || 'Not provided'}</span>
                    </div>
                    <div className="detail-group">
                        <label>Member Since:</label>
                        <span>{formatDate(userInfo.createdAt)}</span>
                    </div>
                </div>
            )}
            <ShopButton variant="primary" size="medium" icon="✏️">
                Edit Profile
            </ShopButton>
        </div>
    );

    const renderPaymentHistoryTab = () => (
        <div className="payment-history">
            <h2>Payment History</h2>
            {paymentHistory.length === 0 ? (
                <div className="empty-state">
                    <p>No payment history found</p>
                    <ShopButton to="/products" variant="primary" size="medium" icon="🛒">
                        Start Shopping
                    </ShopButton>
                </div>
            ) : (
                <div className="payment-list">
                    {paymentHistory.map((payment) => (
                        <div key={payment._id} className="payment-item">
                            <div className="payment-header">
                                <h3>Order #{payment._id.slice(-8)}</h3>
                                <span className="payment-amount">${payment.total}</span>
                            </div>
                            <div className="payment-details">
                                <p>Date: {formatDate(payment.createdAt)}</p>
                                <p>Status: <span className="status-paid">Paid</span></p>
                                <p>Items: {payment.items.length} items</p>
                            </div>
                            <div className="payment-items">
                                {payment.items.map((item, index) => (
                                    <div key={index} className="payment-item-detail">
                                        <span>{item.product.name}</span>
                                        <span>Qty: {item.quantity}</span>
                                        <span>${item.price}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );

    const renderPaymentMethodsTab = () => (
        <div className="payment-methods">
            <h2>Saved Payment Methods</h2>
            {savedPaymentMethods.length === 0 ? (
                <div className="empty-state">
                    <p>No saved payment methods</p>
                    <p>Payment methods will be saved automatically when you make a purchase with the "Save for future" option checked.</p>
                </div>
            ) : (
                <div className="payment-methods-list">
                    {savedPaymentMethods.map((method) => (
                        <div key={method.id} className="payment-method-item">
                            <div className="card-info">
                                <div className="card-brand">{method.brand.toUpperCase()}</div>
                                <div className="card-number">**** **** **** {method.last4}</div>
                                <div className="card-expiry">Expires {method.expMonth}/{method.expYear}</div>
                            </div>
                            <ShopButton 
                                variant="outline" 
                                size="small" 
                                icon="🗑️"
                                onClick={() => deletePaymentMethod(method.id)}
                            >
                                Remove
                            </ShopButton>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );

    if (loading) {
        return <div className="loading">Loading profile...</div>;
    }

    return (
        <div className="profile-container">
            <div className="profile-header">
                <h1>My Profile</h1>
                <p>Manage your account information and payment settings</p>
            </div>

            <div className="profile-tabs">
                <button 
                    className={`tab ${activeTab === 'profile' ? 'active' : ''}`}
                    onClick={() => setActiveTab('profile')}
                >
                    👤 Profile
                </button>
                <button 
                    className={`tab ${activeTab === 'payments' ? 'active' : ''}`}
                    onClick={() => setActiveTab('payments')}
                >
                    💳 Payment History
                </button>
                <button 
                    className={`tab ${activeTab === 'payment-methods' ? 'active' : ''}`}
                    onClick={() => setActiveTab('payment-methods')}
                >
                    💰 Payment Methods
                </button>
            </div>

            <div className="profile-content">
                {activeTab === 'profile' && renderProfileTab()}
                {activeTab === 'payments' && renderPaymentHistoryTab()}
                {activeTab === 'payment-methods' && renderPaymentMethodsTab()}
            </div>
        </div>
    );
};

export default Profile;
