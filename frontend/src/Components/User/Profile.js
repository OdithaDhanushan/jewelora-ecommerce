import React, { useState } from 'react';
import axios from 'axios';

export default function Profile({ userId }) {
  const [profile, setProfile] = useState({});
  const [edit, setEdit] = useState(false);
  const [form, setForm] = useState({});

  React.useEffect(() => {
    axios.get(`http://localhost:3000/api/user/dashboard/${userId}`).then(res => setProfile(res.data.user));
  }, [userId]);

  const handleEdit = () => {
    setEdit(true);
    setForm(profile);
  };
  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });
  const handleSubmit = async e => {
    e.preventDefault();
    await axios.put(`/api/user/profile/${userId}`, form);
    setEdit(false);
  };
  return edit ? (
    <form onSubmit={handleSubmit}>
      <input name="firstName" value={form.firstName || ''} onChange={handleChange} />
      <input name="lastName" value={form.lastName || ''} onChange={handleChange} />
      <input name="email" value={form.email || ''} onChange={handleChange} />
      <input name="phone" value={form.phone || ''} onChange={handleChange} />
      <button type="submit">Save</button>
    </form>
  ) : (
    <div>
      <div>Name: {profile.firstName} {profile.lastName}</div>
      <div>Email: {profile.email}</div>
      <div>Phone: {profile.phone}</div>
      <button onClick={handleEdit}>Edit Profile</button>
    </div>
  );
}
