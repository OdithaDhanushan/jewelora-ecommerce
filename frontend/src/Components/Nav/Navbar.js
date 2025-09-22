import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useCart } from '../../Context/CartContext';
import NotificationBell from '../Notifications/NotificationBell';
import { 
    HiHome, 
    HiSparkles, 
    HiColorSwatch, 
    HiInformationCircle, 
    HiPhone,
    HiSearch,
    HiShoppingBag,
    HiUser,
    HiMenu,
    HiX,
    HiChevronDown,
    HiLogout,
    HiCog,
    HiHeart,
    HiShoppingCart,
    HiViewGrid,
    HiTrendingUp
} from 'react-icons/hi';
import './Navbar.css';

const Navbar = () => {
    const [user, setUser] = useState(null);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [showUserDropdown, setShowUserDropdown] = useState(false);
    const [showProductsDropdown, setShowProductsDropdown] = useState(false);
    const [showSearchModal, setShowSearchModal] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [isScrolled, setIsScrolled] = useState(false);
    const [searchSuggestions, setSearchSuggestions] = useState([]);
    const navigate = useNavigate();
    const location = useLocation();
    const { cartCount } = useCart();

    // Handle scroll effect
    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 20);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Close dropdowns when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (!event.target.closest('.user-menu-container')) {
                setShowUserDropdown(false);
            }
            if (!event.target.closest('.nav-dropdown')) {
                setShowProductsDropdown(false);
            }
        };
        document.addEventListener('click', handleClickOutside);
        return () => document.removeEventListener('click', handleClickOutside);
    }, []);

    useEffect(() => {
        const token = localStorage.getItem('token');
        const userData = localStorage.getItem('user');
        
        if (token && userData) {
            setUser(JSON.parse(userData));
        }
    }, []);

    const handleLogout = useCallback(() => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('userRole');
        setUser(null);
        navigate('/');
        setShowUserDropdown(false);
    }, [navigate]);

    const handleSearch = useCallback((e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
            setSearchQuery('');
            setShowSearchModal(false);
        }
    }, [searchQuery, navigate]);

    // Mock search suggestions - replace with actual API call
    useEffect(() => {
        if (searchQuery.length > 2) {
            const mockSuggestions = [
                'Diamond Rings',
                'Gold Necklaces',
                'Silver Earrings',
                'Pearl Bracelets',
                'Platinum Watches'
            ].filter(item => 
                item.toLowerCase().includes(searchQuery.toLowerCase())
            );
            setSearchSuggestions(mockSuggestions);
        } else {
            setSearchSuggestions([]);
        }
    }, [searchQuery]);

    const productCategories = [
        { name: 'Rings', path: '/products?category=rings', icon: HiSparkles, description: 'Engagement & Wedding' },
        { name: 'Necklaces', path: '/products?category=necklaces', icon: HiHeart, description: 'Chains & Pendants' },
        { name: 'Earrings', path: '/products?category=earrings', icon: HiSparkles, description: 'Studs & Hoops' },
        { name: 'Bracelets', path: '/products?category=bracelets', icon: HiHeart, description: 'Bangles & Tennis' },
        { name: 'Watches', path: '/products?category=watches', icon: HiTrendingUp, description: 'Luxury Timepieces' },
        { name: 'Collections', path: '/products', icon: HiViewGrid, description: 'Featured Sets' }
    ];

    const navItems = [
        { path: '/', label: 'Home', icon: HiHome },
        { path: '/products', label: 'Collection', icon: HiSparkles, hasDropdown: true },
        { path: '/customizer', label: 'Design', icon: HiColorSwatch },
        { path: '/about', label: 'About', icon: HiInformationCircle },
        { path: '/contact', label: 'Contact', icon: HiPhone }
    ];

    const isActivePath = (path) => {
        if (path === '/') return location.pathname === '/';
        return location.pathname.startsWith(path);
    };

    return (
        <>
            <nav className={`navbar ${isScrolled ? 'scrolled' : ''}`}>
                <div className="navbar-container">
                    {/* Brand Section */}
                    <Link to="/" className="navbar-brand">
                        <div className="brand-logo">
                            <img 
                                src="/logo.png" 
                                alt="Jewelora" 
                                className="logo-image"
                                onError={(e) => {
                                    e.target.style.display = 'none';
                                    e.target.nextSibling.style.display = 'flex';
                                }}
                            />
                            <div className="logo-fallback">
                                <HiSparkles className="fallback-icon" />
                            </div>
                        </div>
                        <div className="brand-text">
                            <span className="brand-name">Jewelora</span>
                            <span className="brand-subtitle">Fine Jewelry</span>
                        </div>
                    </Link>

                    {/* Desktop Navigation */}
                    <ul className="nav-links">
                        {navItems.map((item) => (
                            <li key={item.path} className="nav-item">
                                {item.hasDropdown ? (
                                    <div 
                                        className="nav-dropdown"
                                        onMouseEnter={() => setShowProductsDropdown(true)}
                                        onMouseLeave={() => setShowProductsDropdown(false)}
                                    >
                                        <Link 
                                            to={item.path} 
                                            className={`nav-link dropdown-trigger ${isActivePath(item.path) ? 'active' : ''}`}
                                        >
                                            <item.icon className="nav-icon" />
                                            <span>{item.label}</span>
                                            <HiChevronDown className={`dropdown-arrow ${showProductsDropdown ? 'rotated' : ''}`} />
                                        </Link>
                                        <div className={`dropdown-menu ${showProductsDropdown ? 'active' : ''}`}>
                                            <div className="dropdown-grid">
                                                {productCategories.map((category, index) => {
                                                    const IconComponent = category.icon;
                                                    return (
                                                        <Link 
                                                            key={index}
                                                            to={category.path} 
                                                            className="category-item"
                                                            onClick={() => setShowProductsDropdown(false)}
                                                        >
                                                            <IconComponent className="category-icon" />
                                                            <div className="category-content">
                                                                <span className="category-name">{category.name}</span>
                                                                <span className="category-description">{category.description}</span>
                                                            </div>
                                                        </Link>
                                                    );
                                                })}
                                            </div>
                                            <div className="dropdown-footer">
                                                <Link to="/products" className="view-all-btn">
                                                    <HiViewGrid className="btn-icon" />
                                                    View All Collection
                                                </Link>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <Link 
                                        to={item.path} 
                                        className={`nav-link ${isActivePath(item.path) ? 'active' : ''}`}
                                    >
                                        <item.icon className="nav-icon" />
                                        <span>{item.label}</span>
                                    </Link>
                                )}
                            </li>
                        ))}
                    </ul>

                    {/* Action Items */}
                    <div className="nav-actions">
                        {/* Search */}
                        <button 
                            className="action-btn search-btn"
                            onClick={() => setShowSearchModal(true)}
                            title="Search products"
                        >
                            <HiSearch className="btn-icon" />
                            <span className="btn-text">Search</span>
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
                                        <div className="user-avatar">
                                            <HiUser className="avatar-icon" />
                                        </div>
                                        <span className="user-name">{user.name || 'User'}</span>
                                        <HiChevronDown className={`dropdown-arrow ${showUserDropdown ? 'rotated' : ''}`} />
                                    </button>
                                    <div className={`user-dropdown ${showUserDropdown ? 'active' : ''}`}>
                                        <div className="user-info">
                                            <div className="user-avatar-large">
                                                <HiUser className="avatar-icon" />
                                            </div>
                                            <div className="user-details">
                                                <h4 className="user-name">{user.name || 'User'}</h4>
                                                <p className="user-email">{user.email}</p>
                                            </div>
                                        </div>
                                        <div className="dropdown-divider"></div>
                                        <Link to="/dashboard" className="user-menu-item" onClick={() => setShowUserDropdown(false)}>
                                            <HiViewGrid className="item-icon" />
                                            <span>Dashboard</span>
                                        </Link>
                                        <Link to="/profile" className="user-menu-item" onClick={() => setShowUserDropdown(false)}>
                                            <HiCog className="item-icon" />
                                            <span>Profile Settings</span>
                                        </Link>
                                        <Link to="/orders" className="user-menu-item" onClick={() => setShowUserDropdown(false)}>
                                            <HiShoppingBag className="item-icon" />
                                            <span>My Orders</span>
                                        </Link>
                                        <Link to="/wishlist" className="user-menu-item" onClick={() => setShowUserDropdown(false)}>
                                            <HiHeart className="item-icon" />
                                            <span>Wishlist</span>
                                        </Link>
                                        {user.role === 'admin' && (
                                            <>
                                                <div className="dropdown-divider"></div>
                                                <Link to="/admin" className="user-menu-item admin-item" onClick={() => setShowUserDropdown(false)}>
                                                    <HiTrendingUp className="item-icon" />
                                                    <span>Admin Panel</span>
                                                </Link>
                                            </>
                                        )}
                                        <div className="dropdown-divider"></div>
                                        <button onClick={handleLogout} className="logout-btn">
                                            <HiLogout className="item-icon" />
                                            <span>Sign Out</span>
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="auth-buttons">
                                    <Link to="/login" className="auth-btn login-btn">
                                        <HiUser className="btn-icon" />
                                        <span>Login</span>
                                    </Link>
                                    <Link to="/register" className="auth-btn signup-btn">
                                        <span>Sign Up</span>
                                    </Link>
                                </div>
                            )}
                        </div>

                        {/* Notifications */}
                        {user && <NotificationBell />}

                        {/* Cart */}
                        <Link to="/cart" className="action-btn cart-btn" title="Shopping Cart">
                            <HiShoppingCart className="btn-icon" />
                            {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
                        </Link>

                        {/* Mobile Menu Toggle */}
                        <button 
                            className="mobile-menu-btn"
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            aria-label="Toggle mobile menu"
                        >
                            {mobileMenuOpen ? <HiX /> : <HiMenu />}
                        </button>
                    </div>
                </div>

                {/* Mobile Menu */}
                <div className={`mobile-menu ${mobileMenuOpen ? 'active' : ''}`}>
                    <div className="mobile-nav-links">
                        {navItems.map((item) => (
                            <Link 
                                key={item.path}
                                to={item.path} 
                                className={`mobile-nav-link ${isActivePath(item.path) ? 'active' : ''}`}
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                <item.icon className="nav-icon" />
                                <span>{item.label}</span>
                            </Link>
                        ))}
                    </div>
                    {!user && (
                        <div className="mobile-auth">
                            <Link to="/login" className="mobile-auth-btn" onClick={() => setMobileMenuOpen(false)}>
                                Login
                            </Link>
                            <Link to="/register" className="mobile-auth-btn primary" onClick={() => setMobileMenuOpen(false)}>
                                Sign Up
                            </Link>
                        </div>
                    )}
                </div>
            </nav>

            {/* Enhanced Search Modal */}
            {showSearchModal && (
                <div className="search-modal-overlay" onClick={() => setShowSearchModal(false)}>
                    <div className="search-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="search-modal-header">
                            <div className="search-modal-title">
                                <HiSearch className="search-title-icon" />
                                <h3>Search Jewelry</h3>
                            </div>
                            <button 
                                className="search-close"
                                onClick={() => setShowSearchModal(false)}
                                aria-label="Close search"
                            >
                                <HiX />
                            </button>
                        </div>
                        <form onSubmit={handleSearch} className="search-form">
                            <div className="search-input-container">
                                <HiSearch className="search-input-icon" />
                                <input
                                    type="text"
                                    placeholder="Search for rings, necklaces, earrings..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="search-input"
                                    autoFocus
                                />
                                {searchQuery && (
                                    <button 
                                        type="button"
                                        className="search-clear"
                                        onClick={() => setSearchQuery('')}
                                    >
                                        <HiX />
                                    </button>
                                )}
                            </div>
                        </form>
                        
                        {/* Live Search Suggestions */}
                        {searchSuggestions.length > 0 && (
                            <div className="search-suggestions">
                                <h4>Suggestions</h4>
                                {searchSuggestions.map((suggestion, index) => (
                                    <div 
                                        key={index}
                                        className="suggestion-item"
                                        onClick={() => {
                                            setSearchQuery(suggestion);
                                            handleSearch({preventDefault: () => {}});
                                        }}
                                    >
                                        <HiSparkles className="suggestion-icon" />
                                        <span>{suggestion}</span>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Popular Categories */}
                        <div className="search-categories">
                            <h4>Popular Categories</h4>
                            <div className="category-grid">
                                {productCategories.slice(0, 4).map((category, index) => {
                                    const IconComponent = category.icon;
                                    return (
                                        <Link 
                                            key={index}
                                            to={category.path}
                                            className="search-category-item"
                                            onClick={() => setShowSearchModal(false)}
                                        >
                                            <IconComponent className="category-icon" />
                                            <span>{category.name}</span>
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default Navbar;
