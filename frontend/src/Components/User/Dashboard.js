import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function Dashboard({ userId }) {
  const [user, setUser] = useState({});
  useEffect(() => {
    axios.get(`http://localhost:3000/api/user/dashboard/${userId}`).then(res => setUser(res.data.user));
  }, [userId]);
  return (
    <div>
      <h2>Welcome, {user.firstName}</h2>
      <div>Email: {user.email}</div>
      <div>Phone: {user.phone}</div>
      {/* Add more dashboard info here */}
    </div>
  );
}
