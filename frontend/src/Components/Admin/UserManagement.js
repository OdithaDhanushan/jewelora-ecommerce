import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import AdminNav from './AdminNav';
import './AdminComponents.css';

const UserManagement = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedUser, setSelectedUser] = useState(null);
    const [showModal, setShowModal] = useState(false);

    const fetchUsers = React.useCallback(async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get('http://localhost:3000/api/admin/users', {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (response.data.success) {
                setUsers(response.data.data.users);
            }
        } catch (error) {
            console.error('Error fetching users:', error);
            toast.error('Failed to load users');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    const handleDeleteUser = async (userId) => {
        if (!window.confirm('Are you sure you want to delete this user?')) {
            return;
        }

        try {
            const token = localStorage.getItem('token');
            await axios.delete(`http://localhost:3000/api/admin/users/${userId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            toast.success('User deleted successfully');
            fetchUsers();
        } catch (error) {
            console.error('Error deleting user:', error);
            toast.error('Failed to delete user');
        }
    };

    const handleToggleUserStatus = async (userId, currentStatus) => {
        try {
            const token = localStorage.getItem('token');
            await axios.patch(`http://localhost:3000/api/admin/users/${userId}/status`, {
                isActive: !currentStatus
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            toast.success(`User ${!currentStatus ? 'activated' : 'deactivated'} successfully`);
            fetchUsers();
        } catch (error) {
            console.error('Error updating user status:', error);
            toast.error('Failed to update user status');
        }
    };

    const filteredUsers = users.filter(user =>
        user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString();
    };

    if (loading) {
        return (
            <div className="admin-container">
                <div className="loading">Loading users...</div>
            </div>
        );
    }

    return (
        <div className="admin-layout">
            <AdminNav />
            <div className="admin-container">
            <div className="admin-header">
                <h1>User Management</h1>
                <p>Manage your store's users and their accounts</p>
            </div>

            <div className="admin-toolbar">
                <div className="search-box">
                    <input
                        type="text"
                        placeholder="Search users..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="stats-info">
                    Total Users: {users.length}
                </div>
            </div>

            <div className="admin-table-container">
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>User</th>
                            <th>Email</th>
                            <th>Phone</th>
                            <th>Role</th>
                            <th>Joined</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredUsers.map(user => (
                            <tr key={user._id}>
                                <td>
                                    <div className="user-info">
                                        <div className="user-avatar">
                                            {user.firstName.charAt(0)}{user.lastName.charAt(0)}
                                        </div>
                                        <div>
                                            <div className="user-name">
                                                {user.firstName} {user.lastName}
                                            </div>
                                        </div>
                                    </div>
                                </td>
                                <td>{user.email}</td>
                                <td>{user.phone}</td>
                                <td>
                                    <span className={`role-badge ${user.role}`}>
                                        {user.role}
                                    </span>
                                </td>
                                <td>{formatDate(user.createdAt)}</td>
                                <td>
                                    <span className={`status-badge ${user.isActive ? 'active' : 'inactive'}`}>
                                        {user.isActive ? 'Active' : 'Inactive'}
                                    </span>
                                </td>
                                <td>
                                    <div className="action-buttons">
                                        <button
                                            className="btn btn-secondary"
                                            onClick={() => {
                                                setSelectedUser(user);
                                                setShowModal(true);
                                            }}
                                        >
                                            View
                                        </button>
                                        <button
                                            className={`btn ${user.isActive ? 'btn-warning' : 'btn-success'}`}
                                            onClick={() => handleToggleUserStatus(user._id, user.isActive)}
                                        >
                                            {user.isActive ? 'Deactivate' : 'Activate'}
                                        </button>
                                        <button
                                            className="btn btn-danger"
                                            onClick={() => handleDeleteUser(user._id)}
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {filteredUsers.length === 0 && (
                <div className="no-data">
                    <p>No users found matching your search criteria.</p>
                </div>
            )}

            {/* User Detail Modal */}
            {showModal && selectedUser && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>User Details</h3>
                            <button
                                className="modal-close"
                                onClick={() => setShowModal(false)}
                            >
                                ×
                            </button>
                        </div>
                        <div className="modal-body">
                            <div className="user-details">
                                <div className="detail-row">
                                    <label>Name:</label>
                                    <span>{selectedUser.firstName} {selectedUser.lastName}</span>
                                </div>
                                <div className="detail-row">
                                    <label>Email:</label>
                                    <span>{selectedUser.email}</span>
                                </div>
                                <div className="detail-row">
                                    <label>Phone:</label>
                                    <span>{selectedUser.phone}</span>
                                </div>
                                <div className="detail-row">
                                    <label>Role:</label>
                                    <span className={`role-badge ${selectedUser.role}`}>
                                        {selectedUser.role}
                                    </span>
                                </div>
                                <div className="detail-row">
                                    <label>Date of Birth:</label>
                                    <span>{selectedUser.dateOfBirth ? formatDate(selectedUser.dateOfBirth) : 'Not provided'}</span>
                                </div>
                                <div className="detail-row">
                                    <label>Gender:</label>
                                    <span>{selectedUser.gender || 'Not provided'}</span>
                                </div>
                                <div className="detail-row">
                                    <label>Joined:</label>
                                    <span>{formatDate(selectedUser.createdAt)}</span>
                                </div>
                                <div className="detail-row">
                                    <label>Status:</label>
                                    <span className={`status-badge ${selectedUser.isActive ? 'active' : 'inactive'}`}>
                                        {selectedUser.isActive ? 'Active' : 'Inactive'}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
            </div>
        </div>
    );
};

export default UserManagement;