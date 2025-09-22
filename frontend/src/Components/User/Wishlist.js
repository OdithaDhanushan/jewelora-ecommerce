import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function Wishlist({ userId }) {
  const [wishlist, setWishlist] = useState([]);
  const [productId, setProductId] = useState('');
  useEffect(() => {
    axios.get(`http://localhost:3000/api/user/wishlist/${userId}`).then(res => setWishlist(res.data.wishlist));
  }, [userId]);
  const handleAdd = async e => {
    e.preventDefault();
    await axios.post(`http://localhost:3000/api/user/wishlist/${userId}`, { productId });
    setProductId('');
    axios.get(`http://localhost:3000/api/user/wishlist/${userId}`).then(res => setWishlist(res.data.wishlist));
  };
  return (
    <div>
      <h2>Wishlist</h2>
      <form onSubmit={handleAdd}>
        <input value={productId} onChange={e => setProductId(e.target.value)} placeholder="Product ID" />
        <button type="submit">Add to Wishlist</button>
      </form>
      <ul>
        {wishlist.map((item, idx) => (
          <li key={idx}>{item._id}</li>
        ))}
      </ul>
    </div>
  );
}
