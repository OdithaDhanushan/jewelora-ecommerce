import React, { useState } from 'react';
import axios from 'axios';

export default function ResetPassword() {
  const [form, setForm] = useState({ email: '', newPassword: '' });
  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });
  const handleSubmit = async e => {
    e.preventDefault();
    await axios.post('/api/user/reset-password', form);
    // handle success/error
  };
  return (
    <form onSubmit={handleSubmit}>
      <input name="email" placeholder="Email" onChange={handleChange} />
      <input name="newPassword" type="password" placeholder="New Password" onChange={handleChange} />
      <button type="submit">Reset Password</button>
    </form>
  );
}
