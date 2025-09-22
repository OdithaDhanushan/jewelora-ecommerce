import React from 'react';
import './MainHome.css';
import logo from './logo192.png';

const MainHome = () => {
  return (
    <div className="mainhome-container">
      <header className="mainhome-header">
        <div className="mainhome-logo">
          <img src={logo} alt="Logo" />
          <span className="mainhome-brand">Jewelora</span>
        </div>
        <nav className="mainhome-nav">
          <a href="#home">Home</a>
          <a href="#about">About Us</a>
          <a href="#collection">Our Collection</a>
          <div className="mainhome-dropdown">
            <a href="#gem">Gem & Jewelry ▼</a>
            <div className="mainhome-dropdown-content">
              <a href="#gem1">Gem 1</a>
              <a href="#gem2">Gem 2</a>
            </div>
          </div>
          <a href="#promotions">Promotions</a>
          <a href="#contact">Contact Us</a>
        </nav>
        <div className="mainhome-icons">
          <select className="mainhome-currency">
            <option>USD</option>
            <option>LKR</option>
          </select>
          <span className="mainhome-icon">🔍</span>
          <span className="mainhome-icon">👤</span>
          <span className="mainhome-icon">🛒</span>
        </div>
      </header>
      <main className="mainhome-hero">
        <div className="mainhome-hero-text">
          <h1 className="mainhome-title">Jewelora</h1>
          <p className="mainhome-tagline">Wear Them with Pride</p>
        </div>
        <div className="mainhome-hero-img">
          <img src="https://rajajewellers.com/wp-content/uploads/2023/09/Navantare-Bridal-Jewellery.jpg" alt="Bridal Jewellery" />
        </div>
        <button className="mainhome-virtual-btn">Virtual Appointments</button>
      </main>
      <div className="backend-instructions">
        <h2>Backend Instructions</h2>
        <p>To start the backend server, run the following commands:</p>
        <pre>
          <code>
            cd BACKEND
            <br />
            npm start
          </code>
        </pre>
      </div>
    </div>
  );
};

export default MainHome;
