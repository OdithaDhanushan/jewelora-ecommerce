import React from 'react'
import Nav from '../Nav/Nav';
import '../Nav/Nav.css';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const URL = "http://localhost:3000/api/Users";

function AddUser() {
  const navigate = useNavigate();
  const [formData, setFormData] = React.useState({
    name: '',
    address: '',
    email: '',
    contact: ''
  });
  const [loading, setLoading] = React.useState(false);
  const [message, setMessage] = React.useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name || !formData.address || !formData.email || !formData.contact) {
      setMessage('Please fill in all fields');
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      await axios.post(URL, formData);
      setMessage('User added successfully!');
      setFormData({ name: '', address: '', email: '', contact: '' });
      
      // Redirect to user details after successful addition
      setTimeout(() => {
        navigate('/userdetails');
      }, 1500);
    } catch (error) {
      console.error('Error adding user:', error);
      setMessage('Error adding user. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="component-container">
      <Nav />
      <h1>Add User</h1>
      
      <div className="user-card">
        <h2>Add New User</h2>
        
        {message && (
          <div style={{ 
            padding: '10px', 
            marginBottom: '20px', 
            backgroundColor: message.includes('successfully') ? '#d4edda' : '#f8d7da',
            color: message.includes('successfully') ? '#155724' : '#721c24',
            border: '1px solid',
            borderColor: message.includes('successfully') ? '#c3e6cb' : '#f5c6cb',
            borderRadius: '4px'
          }}>
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">Name:</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              style={{ width: '100%', padding: '8px', marginTop: '5px' }}
            />
          </div>

          <div className="form-group">
            <label htmlFor="address">Address:</label>
            <input
              type="text"
              id="address"
              name="address"
              value={formData.address}
              onChange={handleChange}
              required
              style={{ width: '100%', padding: '8px', marginTop: '5px' }}
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">Email:</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              style={{ width: '100%', padding: '8px', marginTop: '5px' }}
            />
          </div>

          <div className="form-group">
            <label htmlFor="contact">Contact:</label>
            <input
              type="text"
              id="contact"
              name="contact"
              value={formData.contact}
              onChange={handleChange}
              required
              style={{ width: '100%', padding: '8px', marginTop: '5px' }}
            />
          </div>

          <div style={{ marginTop: '20px' }}>
            <button 
              type="submit" 
              disabled={loading}
              style={{ 
                padding: '10px 20px', 
                marginRight: '10px',
                backgroundColor: '#007bff',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: loading ? 'not-allowed' : 'pointer'
              }}
            >
              {loading ? 'Adding User...' : 'Add User'}
            </button>
            
            <button 
              type="button"
              onClick={() => navigate('/userdetails')}
              style={{ 
                padding: '10px 20px',
                backgroundColor: '#6c757d',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              View All Users
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddUser
