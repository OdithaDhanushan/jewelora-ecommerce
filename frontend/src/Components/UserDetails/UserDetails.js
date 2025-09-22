import React from 'react';
import Nav from '../Nav/Nav';
import '../Nav/Nav.css';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const URL = "http://localhost:3000/api/Users";

const fetchHandler = async () => {
  return await axios.get(URL).then((res) => res.data);
}

const deleteHandler = async (id) => {
  return await axios.delete(`${URL}/${id}`).then((res) => res.data);
}

function UserDetails() {
  const navigate = useNavigate();
  const [users, setUsers] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);
  const [deleteLoading, setDeleteLoading] = React.useState({});

  // Fetch users function
  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchHandler();
      setUsers(data.Users || []); // Make sure backend sends "Users"
    } catch (err) {
      console.error('Error fetching users:', err);
      setError('Failed to load users. Please check if the backend server is running.');
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchUsers();
  }, []);

  const handleRefresh = () => fetchUsers();

  const handleDelete = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;

    setDeleteLoading(prev => ({ ...prev, [userId]: true }));

    try {
      await deleteHandler(userId);
      setUsers(users.filter(user => user._id !== userId));
    } catch (err) {
      console.error('Error deleting user:', err);
      alert('Error deleting user. Please try again.');
    } finally {
      setDeleteLoading(prev => ({ ...prev, [userId]: false }));
    }
  };

  return (
    <div className="component-container">
      <Nav />
      <h1>User Details</h1>

      <div style={{ marginBottom: '20px', display: 'flex', gap: '10px' }}>
        <button 
          onClick={handleRefresh} 
          disabled={loading}
          style={{ padding: '8px 16px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: loading ? 'not-allowed' : 'pointer' }}
        >
          {loading ? 'Refreshing...' : 'Refresh Users'}
        </button>
        
        <button 
          onClick={() => navigate('/adduser')}
          style={{ padding: '8px 16px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
        >
          Add New User
        </button>
      </div>

      {loading && <div className="user-card"><h2>Loading users...</h2></div>}

      {error && (
        <div className="user-card" style={{ backgroundColor: '#f8d7da', borderColor: '#f5c6cb' }}>
          <h2 style={{ color: '#721c24' }}>Error</h2>
          <p style={{ color: '#721c24' }}>{error}</p>
        </div>
      )}

      {!loading && !error && users.length === 0 && (
        <div className="user-card">
          <h2>No users found</h2>
          <p>There are no users in the database. Add some users first!</p>
        </div>
      )}

      {!loading && !error && users.length > 0 && (
        <div className="user-list">
          {users.map((user, index) => (
            <div key={user._id || index} className="user-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  <h2>Name: {user.name || 'N/A'}</h2>
                  <h2>Email: {user.email || 'N/A'}</h2>
                  <h2>Contact: {user.contact || 'N/A'}</h2>
                  <h2>Address: {user.address || 'N/A'}</h2>
                </div>
                <div style={{ display: 'flex', gap: '8px', marginLeft: '20px' }}>
                  <button 
                    onClick={() => handleDelete(user._id)}
                    disabled={deleteLoading[user._id]}
                    style={{ padding: '6px 12px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', cursor: deleteLoading[user._id] ? 'not-allowed' : 'pointer', fontSize: '12px' }}
                  >
                    {deleteLoading[user._id] ? 'Deleting...' : 'Delete'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default UserDetails;

