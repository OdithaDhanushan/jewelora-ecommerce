import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../Context/CartContext';
import NotificationBell from '../Notifications/NotificationBell';
import './Navbar.css';

const Navbar = () => {
    const [user, setUser] = useState(null);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [showUserDropdown, setShowUserDropdown] = useState(false);
    const [showProductsDropdown, setShowProductsDropdown] = useState(false);
    const [showSearchModal, setShowSearchModal] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const navigate = useNavigate();
    const { cartCount } = useCart();

    useEffect(() => {
        const token = localStorage.getItem('token');
        const userData = localStorage.getItem('user');
        
        if (token && userData) {
            setUser(JSON.parse(userData));
        }
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('userRole');
        setUser(null);
        navigate('/');
        setShowUserDropdown(false);
    };

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
            setSearchQuery('');
            setShowSearchModal(false);
        }
    };

    const productCategories = [
        { name: 'Rings', path: '/products?category=rings', icon: '💍' },
        { name: 'Necklaces', path: '/products?category=necklaces', icon: '📿' },
        { name: 'Earrings', path: '/products?category=earrings', icon: '👂' },
        { name: 'Bracelets', path: '/products?category=bracelets', icon: '🔗' },
        { name: 'Bangles', path: '/products?category=bangles', icon: '⭕' },
        { name: 'Pendants', path: '/products?category=pendants', icon: '🏺' },
        { name: 'Watches', path: '/products?category=watches', icon: '⌚' }
    ];

    return (
        <>
            <nav className="modern-navbar">
                <div className="navbar-container">
                    {/* Left Section - Logo */}
                    <div className="navbar-left">
                        <Link to="/" className="navbar-logo">
                            <div className="logo-icon">
                                <img 
                                    src="/logo.png" 
                                    alt="Jewelora" 
                                    className="logo-image"
                                    onError={(e) => {
                                        e.target.style.display = 'none';
                                        e.target.nextSibling.style.display = 'flex';
                                    }}
                                />
                                <span className="logo-fallback">�</span>
                            </div>
                            <div className="logo-text">
                                <span className="brand-name">Jewelora</span>
                                <span className="brand-subtitle">Fine Jewelry</span>
                            </div>
                        </Link>
                    </div>

                    {/* Center Section - Navigation */}
                    <div className={`navbar-center ${mobileMenuOpen ? 'mobile-open' : ''}`}>
                        <div className="nav-links">
                            <Link to="/" className="nav-link">
                                <span className="nav-icon">🏠</span>
                                <span>Home</span>
                            </Link>
                            
                            <div 
                                className="nav-dropdown"
                                onMouseEnter={() => setShowProductsDropdown(true)}
                                onMouseLeave={() => setShowProductsDropdown(false)}
                            >
                                <Link to="/products" className="nav-link dropdown-trigger">
                                    <span className="nav-icon">💎</span>
                                    <span>Collection</span>
                                    <span className="dropdown-arrow">⌄</span>
                                </Link>
                                {showProductsDropdown && (
                                    <div className="modern-dropdown">
                                        <div className="dropdown-grid">
                                            {productCategories.map((category, index) => (
                                                <Link 
                                                    key={index}
                                                    to={category.path} 
                                                    className="dropdown-item"
                                                    onClick={() => setShowProductsDropdown(false)}
                                                >
                                                    <span className="item-icon">{category.icon}</span>
                                                    <span>{category.name}</span>
                                                </Link>
                                            ))}
                                        </div>
                                        <div className="dropdown-footer">
                                            <Link to="/products" className="view-all-btn">
                                                View All Collection →
                                            </Link>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <Link to="/customizer" className="nav-link">
                                <span className="nav-icon">🎨</span>
                                <span>Design</span>
                            </Link>
                            
                            <Link to="/about" className="nav-link">
                                <span className="nav-icon">ℹ️</span>
                                <span>About</span>
                            </Link>
                            
                            <Link to="/contact" className="nav-link">
                                <span className="nav-icon">📞</span>
                                <span>Contact</span>
                            </Link>
                        </div>
                    </div>

                    {/* Right Section - Actions */}
                    <div className="navbar-right">
                        {/* Search Button */}
                        <button 
                            className="action-btn search-btn"
                            onClick={() => setShowSearchModal(true)}
                            title="Search"
                        >
                            <span className="btn-icon">🔍</span>
                        </button>

                        {/* User Menu */}
                        <div className="user-menu-container">
                            {user ? (
                                <div className="user-menu">
                                    <button 
                                        className="action-btn user-btn"
                                        onClick={() => setShowUserDropdown(!showUserDropdown)}
                                        title={`Welcome, ${user.name || user.email}`}
                                    >
                                        <span className="btn-icon">👤</span>
                                        <span className="user-name">{user.name || 'User'}</span>
                                        <span className="dropdown-arrow">⌄</span>
                                    </button>
                                    {showUserDropdown && (
                                        <div className="modern-dropdown user-dropdown">
                                            <div className="dropdown-header">
                                                <div className="user-info">
                                                    <div className="user-avatar">👤</div>
                                                    <div className="user-details">
                                                        <div className="user-name">{user.name || 'User'}</div>
                                                        <div className="user-email">{user.email}</div>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="dropdown-body">
                                                <Link to="/dashboard" className="dropdown-item" onClick={() => setShowUserDropdown(false)}>
                                                    <span className="item-icon">📊</span>
                                                    <span>Dashboard</span>
                                                </Link>
                                                <Link to="/profile" className="dropdown-item" onClick={() => setShowUserDropdown(false)}>
                                                    <span className="item-icon">⚙️</span>
                                                    <span>Profile</span>
                                                </Link>
                                                <Link to="/orders" className="dropdown-item" onClick={() => setShowUserDropdown(false)}>
                                                    <span className="item-icon">📦</span>
                                                    <span>Orders</span>
                                                </Link>
                                                <Link to="/wishlist" className="dropdown-item" onClick={() => setShowUserDropdown(false)}>
                                                    <span className="item-icon">❤️</span>
                                                    <span>Wishlist</span>
                                                </Link>
                                                {user.role === 'admin' && (
                                                    <Link to="/admin" className="dropdown-item admin-item" onClick={() => setShowUserDropdown(false)}>
                                                        <span className="item-icon">🛡️</span>
                                                        <span>Admin Panel</span>
                                                    </Link>
                                                )}
                                            </div>
                                            <div className="dropdown-footer">
                                                <button onClick={handleLogout} className="logout-btn">
                                                    <span className="item-icon">🚪</span>
                                                    <span>Sign Out</span>
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <Link to="/login" className="action-btn login-btn" title="Sign In">
                                    <span className="btn-icon">👤</span>
                                    <span className="btn-text">Sign In</span>
                                </Link>
                            )}
                        </div>

                        {/* Notifications */}
                        {user && <NotificationBell />}

                        {/* Cart */}
                        <Link to="/cart" className="action-btn cart-btn" title="Shopping Cart">
                            <span className="btn-icon">🛒</span>
                            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
                        </Link>

                        {/* Mobile Menu Toggle */}
                        <button 
                            className="mobile-toggle"
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        >
                            <span className={`hamburger ${mobileMenuOpen ? 'active' : ''}`}>
                                <span></span>
                                <span></span>
                                <span></span>
                            </span>
                        </button>
                    </div>
                </div>
            </nav>

            {/* Search Modal */}
            {showSearchModal && (
                <div className="search-modal-overlay" onClick={() => setShowSearchModal(false)}>
                    <div className="search-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="search-modal-header">
                            <h3>Search Jewelry</h3>
                            <button 
                                className="close-btn"
                                onClick={() => setShowSearchModal(false)}
                            >
                                ✕
                            </button>
                        </div>
                        <form onSubmit={handleSearch} className="search-form">
                            <input
                                type="text"
                                placeholder="Search for rings, necklaces, earrings..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="search-input"
                                autoFocus
                            />
                            <button type="submit" className="search-submit-btn">
                                Search
                            </button>
                        </form>
                        <div className="search-suggestions">
                            <div className="suggestion-category">
                                <h4>Popular Searches</h4>
                                <div className="suggestion-tags">
                                    <span onClick={() => {setSearchQuery('diamond rings'); handleSearch({preventDefault: () => {}});}}>Diamond Rings</span>
                                    <span onClick={() => {setSearchQuery('gold necklaces'); handleSearch({preventDefault: () => {}});}}>Gold Necklaces</span>
                                    <span onClick={() => {setSearchQuery('pearl earrings'); handleSearch({preventDefault: () => {}});}}>Pearl Earrings</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Mobile Menu Overlay */}
            {mobileMenuOpen && (
                <div 
                    className="mobile-overlay"
                    onClick={() => setMobileMenuOpen(false)}
                />
            )}
        </>
    );
};

export default Navbar;
