import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import ShopButton from '../Common/ShopButton';
import RecentlyViewed from '../Products/RecentlyViewed';
import './Home.css';

const Home = () => {
    const [currentSlide, setCurrentSlide] = useState(0);
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        setIsLoaded(true);
        const interval = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % 3);
        }, 5000);
        return () => clearInterval(interval);
    }, []);

    const heroSlides = [
        {
            title: "Crown Your Love",
            subtitle: "Exquisite Engagement Rings",
            description: "Discover our collection of handcrafted engagement rings, each piece telling a unique love story",
            image: "/images/hero/engagement-rings.jpg",
            cta: "Explore Rings",
            link: "/products?category=rings"
        },
        {
            title: "Timeless Elegance",
            subtitle: "Luxury Necklaces",
            description: "Adorn yourself with our stunning collection of necklaces, crafted with precision and passion",
            image: "/images/hero/luxury-necklaces.jpg",
            cta: "View Collection",
            link: "/products?category=necklaces"
        },
        {
            title: "Design Your Dream",
            subtitle: "Custom Jewelry Studio",
            description: "Create your own masterpiece with our innovative design customizer and expert craftsmen",
            image: "/images/hero/custom-jewelry.jpg",
            cta: "Start Designing",
            link: "/customizer"
        }
    ];

    const featuredCategories = [
        {
            name: "Engagement Rings",
            icon: "💍",
            count: "150+",
            description: "Symbols of eternal love",
            link: "/products?category=rings"
        },
        {
            name: "Luxury Necklaces",
            icon: "📿",
            count: "200+",
            description: "Elegance redefined",
            link: "/products?category=necklaces"
        },
        {
            name: "Diamond Earrings",
            icon: "💎",
            count: "180+",
            description: "Sparkle and shine",
            link: "/products?category=earrings"
        },
        {
            name: "Custom Designs",
            icon: "🎨",
            count: "∞",
            description: "Your vision, our craft",
            link: "/customizer"
        }
    ];

    const testimonials = [
        {
            name: "Sarah Johnson",
            role: "Bride",
            content: "The engagement ring was absolutely perfect! The craftsmanship exceeded all my expectations.",
            rating: 5,
            image: "👩"
        },
        {
            name: "Michael Chen",
            role: "Customer",
            content: "Outstanding quality and service. My wife loves her anniversary necklace.",
            rating: 5,
            image: "👨"
        },
        {
            name: "Emily Rodriguez",
            role: "Designer",
            content: "The custom design process was amazing. They brought my vision to life beautifully.",
            rating: 5,
            image: "👩‍🎨"
        }
    ];

    const stats = [
        { number: "25+", label: "Years of Excellence" },
        { number: "10,000+", label: "Happy Customers" },
        { number: "50+", label: "Master Craftsmen" },
        { number: "100%", label: "Satisfaction Guarantee" }
    ];

    return (
        <div className={`home-container ${isLoaded ? 'loaded' : ''}`}>
            {/* Hero Section */}
            <section className="hero-section">
                <div className="hero-slider">
                    {heroSlides.map((slide, index) => (
                        <div 
                            key={index}
                            className={`hero-slide ${currentSlide === index ? 'active' : ''}`}
                        >
                            <div className="hero-content">
                                <div className="hero-text">
                                    <h1 className="hero-title">{slide.title}</h1>
                                    <h2 className="hero-subtitle">{slide.subtitle}</h2>
                                    <p className="hero-description">{slide.description}</p>
                                    <ShopButton 
                                        to={slide.link} 
                                        variant="hero" 
                                        size="large"
                                        icon="→"
                                        iconPosition="right"
                                    >
                                        {slide.cta}
                                    </ShopButton>
                                </div>
                                <div className="hero-image">
                                    <div className="jewelry-display">
                                        <img 
                                            src={slide.image} 
                                            alt={slide.title}
                                            className="hero-product-image"
                                            onError={(e) => {
                                                e.target.style.display = 'none';
                                                e.target.nextSibling.style.display = 'flex';
                                            }}
                                        />
                                        <div className="fallback-jewelry-display" style={{display: 'flex'}}>
                                            <div className="jewelry-placeholder">
                                                <span className="jewelry-icon">💍</span>
                                                <div className="placeholder-text">{slide.title}</div>
                                            </div>
                                            <div className="sparkle sparkle-1">✨</div>
                                            <div className="sparkle sparkle-2">✨</div>
                                            <div className="sparkle sparkle-3">✨</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
                
                {/* Hero Navigation */}
                <div className="hero-nav">
                    {heroSlides.map((_, index) => (
                        <button
                            key={index}
                            className={`nav-dot ${currentSlide === index ? 'active' : ''}`}
                            onClick={() => setCurrentSlide(index)}
                        />
                    ))}
                </div>
            </section>

            {/* Stats Section */}
            <section className="stats-section">
                <div className="container">
                    <div className="stats-grid">
                        {stats.map((stat, index) => (
                            <div key={index} className="stat-item">
                                <div className="stat-number">{stat.number}</div>
                                <div className="stat-label">{stat.label}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Featured Categories */}
            <section className="categories-section">
                <div className="container">
                    <div className="section-header">
                        <h2>Our Collections</h2>
                        <p>Discover our carefully curated selection of premium jewelry</p>
                    </div>
                    <div className="categories-grid">
                        {featuredCategories.map((category, index) => (
                            <Link key={index} to={category.link} className="category-card">
                                <div className="category-icon">{category.icon}</div>
                                <div className="category-content">
                                    <h3>{category.name}</h3>
                                    <div className="category-count">{category.count} Pieces</div>
                                    <p>{category.description}</p>
                                </div>
                                <div className="category-arrow">→</div>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            {/* Custom Design CTA */}
            <section className="custom-cta-section">
                <div className="container">
                    <div className="custom-cta-content">
                        <div className="cta-text">
                            <h2>Create Your Masterpiece</h2>
                            <p>Design your own unique jewelry with our innovative customizer. Bring your vision to life with our expert craftsmen.</p>
                            <div className="cta-features">
                                <div className="feature">
                                    <span className="feature-icon">🎨</span>
                                    <span>3D Design Tool</span>
                                </div>
                                <div className="feature">
                                    <span className="feature-icon">👨‍🎨</span>
                                    <span>Expert Craftsmen</span>
                                </div>
                                <div className="feature">
                                    <span className="feature-icon">💎</span>
                                    <span>Premium Materials</span>
                                </div>
                            </div>
                            <ShopButton 
                                to="/customizer" 
                                variant="gradient-royal" 
                                size="large"
                                icon="🎨"
                                iconPosition="left"
                            >
                                Start Designing
                            </ShopButton>
                        </div>
                        <div className="cta-visual">
                            <div className="design-preview">
                                <div className="preview-ring">💍</div>
                                <div className="preview-necklace">📿</div>
                                <div className="preview-earrings">💎</div>
                                <div className="floating-elements">
                                    <span className="element element-1">✨</span>
                                    <span className="element element-2">💫</span>
                                    <span className="element element-3">⭐</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Testimonials */}
            <section className="testimonials-section">
                <div className="container">
                    <div className="section-header">
                        <h2>What Our Customers Say</h2>
                        <p>Real stories from our satisfied customers</p>
                    </div>
                    <div className="testimonials-grid">
                        {testimonials.map((testimonial, index) => (
                            <div key={index} className="testimonial-card">
                                <div className="testimonial-content">
                                    <div className="stars">
                                        {[...Array(testimonial.rating)].map((_, i) => (
                                            <span key={i} className="star">⭐</span>
                                        ))}
                                    </div>
                                    <p>"{testimonial.content}"</p>
                                </div>
                                <div className="testimonial-author">
                                    <div className="author-avatar">{testimonial.image}</div>
                                    <div className="author-info">
                                        <h4>{testimonial.name}</h4>
                                        <span>{testimonial.role}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Newsletter Signup */}
            <section className="newsletter-section">
                <div className="container">
                    <div className="newsletter-content">
                        <h2>Stay in the Loop</h2>
                        <p>Subscribe to our newsletter for exclusive offers, new arrivals, and jewelry care tips</p>
                        <div className="newsletter-form">
                            <input 
                                type="email" 
                                placeholder="Enter your email address"
                                className="email-input"
                            />
                            <ShopButton 
                                variant="newsletter" 
                                size="medium"
                                icon="📧"
                                iconPosition="right"
                                onClick={() => {
                                    // Handle newsletter subscription
                                    const email = document.querySelector('.email-input').value;
                                    if (email) {
                                        console.log('Subscribing:', email);
                                        // Add your subscription logic here
                                    }
                                }}
                            >
                                Subscribe
                            </ShopButton>
                        </div>
                        <div className="newsletter-benefits">
                            <span>🎁 Exclusive member discounts</span>
                            <span>📧 Early access to sales</span>
                            <span>💎 New collection previews</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Recently Viewed Section */}
            <section className="recently-viewed-home">
                <div className="container">
                    <RecentlyViewed 
                        limit={6} 
                        title="Continue Shopping" 
                        showTitle={true}
                    />
                </div>
            </section>
        </div>
    );
};

export default Home;