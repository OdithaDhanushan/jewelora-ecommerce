import React, { useState } from 'react';
import ShopButton from '../Common/ShopButton';
import './Promotions.css';

const Promotions = () => {
    const [activeCategory, setActiveCategory] = useState('all');

    const categories = [
        { id: 'all', label: 'All Offers', icon: '🎁' },
        { id: 'rings', label: 'Rings', icon: '💍' },
        { id: 'necklaces', label: 'Necklaces', icon: '📿' },
        { id: 'earrings', label: 'Earrings', icon: '💎' },
        { id: 'bracelets', label: 'Bracelets', icon: '🔗' },
        { id: 'custom', label: 'Custom Design', icon: '🎨' }
    ];

    const promotions = [
        {
            id: 1,
            title: 'Valentine\'s Day Special',
            category: 'rings',
            discount: '30%',
            originalPrice: '$2,500',
            salePrice: '$1,750',
            description: 'Romantic engagement rings and wedding bands with premium diamonds',
            image: '💍',
            validUntil: '2024-02-14',
            featured: true,
            badge: 'Limited Time',
            details: [
                'Premium diamond engagement rings',
                'Custom engraving included',
                'Free resizing for 1 year',
                'Complimentary jewelry box'
            ]
        },
        {
            id: 2,
            title: 'Summer Collection Sale',
            category: 'necklaces',
            discount: '25%',
            originalPrice: '$1,800',
            salePrice: '$1,350',
            description: 'Elegant necklaces and pendants perfect for summer occasions',
            image: '📿',
            validUntil: '2024-08-31',
            featured: false,
            badge: 'Seasonal',
            details: [
                'Gold and silver necklaces',
                'Pearl and gemstone pendants',
                'Adjustable chain lengths',
                'Gift wrapping available'
            ]
        },
        {
            id: 3,
            title: 'Custom Design Package',
            category: 'custom',
            discount: '20%',
            originalPrice: '$3,000',
            salePrice: '$2,400',
            description: 'Create your dream jewelry with our master craftsmen',
            image: '🎨',
            validUntil: '2024-12-31',
            featured: true,
            badge: 'Exclusive',
            details: [
                'Personal consultation with designer',
                '3D design mockup included',
                'Premium materials guaranteed',
                'Lifetime warranty'
            ]
        },
        {
            id: 4,
            title: 'Earring Extravaganza',
            category: 'earrings',
            discount: '35%',
            originalPrice: '$1,200',
            salePrice: '$780',
            description: 'Stunning earrings from studs to chandeliers',
            image: '💎',
            validUntil: '2024-06-30',
            featured: false,
            badge: 'Popular',
            details: [
                'Diamond and gemstone earrings',
                'Multiple styles available',
                'Hypoallergenic materials',
                'Free ear piercing consultation'
            ]
        },
        {
            id: 5,
            title: 'Bracelet Bonanza',
            category: 'bracelets',
            discount: '28%',
            originalPrice: '$950',
            salePrice: '$684',
            description: 'Charming bracelets for every wrist and occasion',
            image: '🔗',
            validUntil: '2024-07-15',
            featured: false,
            badge: 'Trending',
            details: [
                'Gold and silver bracelets',
                'Charm bracelets available',
                'Adjustable sizing',
                'Engraving service included'
            ]
        },
        {
            id: 6,
            title: 'Anniversary Collection',
            category: 'rings',
            discount: '22%',
            originalPrice: '$2,200',
            salePrice: '$1,716',
            description: 'Celebrate your love with our anniversary ring collection',
            image: '💍',
            validUntil: '2024-09-30',
            featured: false,
            badge: 'Romantic',
            details: [
                'Eternity rings available',
                'Matching sets for couples',
                'Custom date engraving',
                'Romantic gift packaging'
            ]
        }
    ];

    const filteredPromotions = activeCategory === 'all' 
        ? promotions 
        : promotions.filter(promo => promo.category === activeCategory);

    const featuredPromotions = promotions.filter(promo => promo.featured);

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        });
    };

    const getDaysRemaining = (dateString) => {
        const today = new Date();
        const targetDate = new Date(dateString);
        const diffTime = targetDate - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays > 0 ? diffDays : 0;
    };

    return (
        <div className="promotions-container">
            {/* Hero Section */}
            <div className="promotions-hero">
                <div className="hero-content">
                    <h1>Exclusive Promotions</h1>
                    <p>Discover amazing deals on premium jewelry and custom designs</p>
                    <div className="hero-stats">
                        <div className="stat">
                            <span className="stat-number">50%</span>
                            <span className="stat-label">Max Discount</span>
                        </div>
                        <div className="stat">
                            <span className="stat-number">24/7</span>
                            <span className="stat-label">Online Offers</span>
                        </div>
                        <div className="stat">
                            <span className="stat-number">Free</span>
                            <span className="stat-label">Shipping</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Featured Promotions */}
            <div className="featured-section">
                <div className="container">
                    <h2>🌟 Featured Offers</h2>
                    <div className="featured-grid">
                        {featuredPromotions.map(promo => (
                            <div key={promo.id} className="featured-card">
                                <div className="card-header">
                                    <div className="promo-badge featured">{promo.badge}</div>
                                    <div className="discount-badge">{promo.discount} OFF</div>
                                </div>
                                <div className="card-image">
                                    <span className="product-icon">{promo.image}</span>
                                </div>
                                <div className="card-content">
                                    <h3>{promo.title}</h3>
                                    <p className="promo-description">{promo.description}</p>
                                    <div className="price-section">
                                        <span className="original-price">{promo.originalPrice}</span>
                                        <span className="sale-price">{promo.salePrice}</span>
                                    </div>
                                    <div className="validity">
                                        <span className="valid-until">Valid until: {formatDate(promo.validUntil)}</span>
                                        <span className="days-remaining">
                                            {getDaysRemaining(promo.validUntil)} days left
                                        </span>
                                    </div>
                                    <ShopButton 
                                        to={`/products?category=${promo.category}&promo=${promo.id}`}
                                        variant="shop-now" 
                                        size="medium"
                                        icon="🛒"
                                        iconPosition="right"
                                    >
                                        Shop Now
                                    </ShopButton>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Category Filter */}
            <div className="category-section">
                <div className="container">
                    <h2>Browse by Category</h2>
                    <div className="category-filters">
                        {categories.map(category => (
                            <button
                                key={category.id}
                                className={`category-btn ${activeCategory === category.id ? 'active' : ''}`}
                                onClick={() => setActiveCategory(category.id)}
                            >
                                <span className="category-icon">{category.icon}</span>
                                <span className="category-label">{category.label}</span>
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Promotions Grid */}
            <div className="promotions-section">
                <div className="container">
                    <h2>All Promotions</h2>
                    <div className="promotions-grid">
                        {filteredPromotions.map(promo => (
                            <div key={promo.id} className="promotion-card">
                                <div className="card-header">
                                    <div className="promo-badge">{promo.badge}</div>
                                    <div className="discount-badge">{promo.discount} OFF</div>
                                </div>
                                <div className="card-image">
                                    <span className="product-icon">{promo.image}</span>
                                </div>
                                <div className="card-content">
                                    <h3>{promo.title}</h3>
                                    <p className="promo-description">{promo.description}</p>
                                    <div className="price-section">
                                        <span className="original-price">{promo.originalPrice}</span>
                                        <span className="sale-price">{promo.salePrice}</span>
                                    </div>
                                    <div className="validity">
                                        <span className="valid-until">Valid until: {formatDate(promo.validUntil)}</span>
                                        <span className="days-remaining">
                                            {getDaysRemaining(promo.validUntil)} days left
                                        </span>
                                    </div>
                                    <div className="promo-details">
                                        <h4>What's Included:</h4>
                                        <ul>
                                            {promo.details.map((detail, index) => (
                                                <li key={index}>{detail}</li>
                                            ))}
                                        </ul>
                                    </div>
                                    <ShopButton 
                                        to={`/products?category=${promo.category}&promo=${promo.id}`}
                                        variant="shop-now" 
                                        size="medium"
                                        icon="🛒"
                                        iconPosition="right"
                                    >
                                        Shop Now
                                    </ShopButton>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Special Offers Banner */}
            <div className="special-offers">
                <div className="container">
                    <div className="offers-banner">
                        <div className="banner-content">
                            <h2>🎉 Limited Time Offers</h2>
                            <p>Don't miss out on these exclusive deals. Limited quantities available!</p>
                            <div className="offer-highlights">
                                <div className="highlight">
                                    <span className="highlight-icon">🚚</span>
                                    <span>Free Shipping</span>
                                </div>
                                <div className="highlight">
                                    <span className="highlight-icon">💎</span>
                                    <span>Premium Quality</span>
                                </div>
                                <div className="highlight">
                                    <span className="highlight-icon">🛡️</span>
                                    <span>Lifetime Warranty</span>
                                </div>
                            </div>
                        </div>
                        <div className="banner-cta">
                            <button className="cta-btn">View All Offers</button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Newsletter Signup */}
            <div className="newsletter-section">
                <div className="container">
                    <div className="newsletter-content">
                        <h2>Stay Updated on New Offers</h2>
                        <p>Subscribe to our newsletter and be the first to know about exclusive promotions and new arrivals</p>
                        <div className="newsletter-form">
                            <input 
                                type="email" 
                                placeholder="Enter your email address"
                                className="email-input"
                            />
                            <button className="subscribe-btn">Subscribe</button>
                        </div>
                        <div className="newsletter-benefits">
                            <span>✅ Early access to sales</span>
                            <span>✅ Exclusive member discounts</span>
                            <span>✅ New product notifications</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Promotions;
