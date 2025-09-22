import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function PurchaseHistory({ userId }) {
  const [history, setHistory] = useState([]);
  useEffect(() => {
    axios.get(`http://localhost:3000/api/user/history/${userId}`).then(res => setHistory(res.data.history));
  }, [userId]);
  return (
    <div>
      <h2>Purchase History</h2>
      <ul>
        {history.map((order, idx) => (
          <li key={idx}>Order ID: {order._id}</li>
        ))}
      </ul>
    </div>
  );
}
