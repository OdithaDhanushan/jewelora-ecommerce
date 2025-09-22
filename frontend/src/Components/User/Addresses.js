import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function Addresses({ userId }) {
  const [addresses, setAddresses] = useState([]);
  const [form, setForm] = useState({ street: '', city: '', state: '', zipCode: '', country: '' });
  useEffect(() => {
    axios.get(`http://localhost:3000/api/user/addresses/${userId}`).then(res => setAddresses(res.data.addresses));
  }, [userId]);
  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });
  const handleSubmit = async e => {
    e.preventDefault();
    await axios.post(`http://localhost:3000/api/user/addresses/${userId}`, form);
    setForm({ street: '', city: '', state: '', zipCode: '', country: '' });
    axios.get(`http://localhost:3000/api/user/addresses/${userId}`).then(res => setAddresses(res.data.addresses));
  };
  return (
    <div>
      <h2>Saved Addresses</h2>
      <form onSubmit={handleSubmit}>
        <input name="street" placeholder="Street" onChange={handleChange} value={form.street} />
        <input name="city" placeholder="City" onChange={handleChange} value={form.city} />
        <input name="state" placeholder="State" onChange={handleChange} value={form.state} />
        <input name="zipCode" placeholder="Zip Code" onChange={handleChange} value={form.zipCode} />
        <input name="country" placeholder="Country" onChange={handleChange} value={form.country} />
        <button type="submit">Add Address</button>
      </form>
      <ul>
        {addresses.map((addr, idx) => (
          <li key={idx}>{addr.street}, {addr.city}, {addr.state}, {addr.zipCode}, {addr.country}</li>
        ))}
      </ul>
    </div>
  );
}
