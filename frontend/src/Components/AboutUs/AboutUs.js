import React, { useState } from 'react';
import './AboutUs.css';

const AboutUs = () => {
    const [activeTab, setActiveTab] = useState('story');

    const tabs = [
        { id: 'story', label: 'Our Story', icon: '📖' },
        { id: 'mission', label: 'Mission & Values', icon: '🎯' },
        { id: 'team', label: 'Our Team', icon: '👥' },
        { id: 'heritage', label: 'Heritage', icon: '🏛️' }
    ];

    const teamMembers = [
        {
            name: 'Rajesh Kumar',
            position: 'Founder & Master Craftsman',
            image: '👨‍🎨',
            experience: '25+ years',
            specialty: 'Diamond Setting & Custom Design',
            description: 'With over two decades of experience, Rajesh brings unparalleled expertise in traditional and modern jewelry crafting techniques.'
        },
        {
            name: 'Priya Sharma',
            position: 'Creative Director',
            image: '👩‍🎨',
            experience: '15+ years',
            specialty: 'Design Innovation & Trends',
            description: 'Priya leads our design team with a keen eye for contemporary trends while respecting traditional craftsmanship.'
        },
        {
            name: 'David Fernando',
            position: 'Gemologist & Quality Director',
            image: '👨‍🔬',
            experience: '20+ years',
            specialty: 'Gemstone Certification & Quality',
            description: 'David ensures every piece meets the highest standards with his extensive knowledge of gemstones and quality control.'
        },
        {
            name: 'Sarah Johnson',
            position: 'Customer Experience Manager',
            image: '👩‍💼',
            experience: '10+ years',
            specialty: 'Client Relations & Service',
            description: 'Sarah ensures every customer receives exceptional service and finds their perfect piece of jewelry.'
        }
    ];

    const milestones = [
        { year: '1999', title: 'Founded', description: 'Jewelora was established with a vision to create exceptional jewelry' },
        { year: '2005', title: 'First Showroom', description: 'Opened our flagship showroom in Colombo' },
        { year: '2010', title: 'International Recognition', description: 'Received international awards for craftsmanship' },
        { year: '2015', title: 'Digital Innovation', description: 'Launched online platform and custom design tools' },
        { year: '2020', title: 'Sustainability Initiative', description: 'Committed to ethical sourcing and sustainable practices' },
        { year: '2024', title: 'Design Studio', description: 'Launched innovative design customizer platform' }
    ];

    const values = [
        {
            icon: '💎',
            title: 'Excellence',
            description: 'We strive for perfection in every piece, ensuring the highest quality craftsmanship and materials.'
        },
        {
            icon: '🤝',
            title: 'Trust',
            description: 'Building lasting relationships through transparency, integrity, and exceptional customer service.'
        },
        {
            icon: '🎨',
            title: 'Creativity',
            description: 'Embracing innovation while honoring traditional techniques to create unique, timeless pieces.'
        },
        {
            icon: '🌍',
            title: 'Sustainability',
            description: 'Committed to ethical sourcing and environmentally responsible practices in all our operations.'
        }
    ];

    const certifications = [
        { name: 'GIA Certified', description: 'Gemological Institute of America' },
        { name: 'ISO 9001', description: 'Quality Management System' },
        { name: 'Responsible Jewellery Council', description: 'Ethical Business Practices' },
        { name: 'Sri Lanka Gem & Jewellery Association', description: 'Industry Excellence' }
    ];

    const renderContent = () => {
        switch (activeTab) {
            case 'story':
                return (
                    <div className="tab-content">
                        <div className="story-section">
                            <div className="story-text">
                                <h3>Our Journey Begins</h3>
                                <p>
                                    Founded in 1999 by master craftsman Rajesh Kumar, Jewelora began as a small workshop 
                                    with a simple mission: to create jewelry that tells stories and captures moments. 
                                    What started as a passion for traditional craftsmanship has evolved into one of 
                                    Sri Lanka's most respected jewelry houses.
                                </p>
                                <p>
                                    Over the years, we've had the privilege of creating thousands of pieces that have 
                                    marked life's most precious moments - engagements, weddings, anniversaries, and 
                                    celebrations. Each piece is crafted with love, attention to detail, and a deep 
                                    respect for the art of jewelry making.
                                </p>
                                <p>
                                    Today, Jewelora stands as a testament to the power of combining traditional 
                                    techniques with modern innovation, creating pieces that are both timeless and 
                                    contemporary.
                                </p>
                            </div>
                            <div className="story-image">
                                <div className="image-placeholder">
                                    <span className="image-icon">🏭</span>
                                    <p>Our Original Workshop</p>
                                </div>
                            </div>
                        </div>
                        
                        <div className="milestones-section">
                            <h3>Our Journey Through Time</h3>
                            <div className="milestones-timeline">
                                {milestones.map((milestone, index) => (
                                    <div key={index} className="milestone-item">
                                        <div className="milestone-year">{milestone.year}</div>
                                        <div className="milestone-content">
                                            <h4>{milestone.title}</h4>
                                            <p>{milestone.description}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                );

            case 'mission':
                return (
                    <div className="tab-content">
                        <div className="mission-section">
                            <div className="mission-statement">
                                <h3>Our Mission</h3>
                                <p>
                                    To create exceptional jewelry that celebrates life's most precious moments, 
                                    combining traditional craftsmanship with modern innovation while maintaining 
                                    the highest standards of quality, ethics, and customer service.
                                </p>
                            </div>
                            
                            <div className="values-grid">
                                {values.map((value, index) => (
                                    <div key={index} className="value-card">
                                        <div className="value-icon">{value.icon}</div>
                                        <h4>{value.title}</h4>
                                        <p>{value.description}</p>
                                    </div>
                                ))}
                            </div>
                            
                            <div className="certifications-section">
                                <h3>Our Certifications & Standards</h3>
                                <div className="certifications-grid">
                                    {certifications.map((cert, index) => (
                                        <div key={index} className="certification-item">
                                            <div className="cert-badge">🏆</div>
                                            <div className="cert-info">
                                                <h4>{cert.name}</h4>
                                                <p>{cert.description}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                );

            case 'team':
                return (
                    <div className="tab-content">
                        <div className="team-section">
                            <div className="team-intro">
                                <h3>Meet Our Master Craftsmen</h3>
                                <p>
                                    Our team of skilled artisans, designers, and gemologists work together to bring 
                                    your vision to life. Each member brings unique expertise and passion to create 
                                    jewelry that exceeds expectations.
                                </p>
                            </div>
                            
                            <div className="team-grid">
                                {teamMembers.map((member, index) => (
                                    <div key={index} className="team-member">
                                        <div className="member-image">
                                            <span className="member-avatar">{member.image}</span>
                                        </div>
                                        <div className="member-info">
                                            <h4>{member.name}</h4>
                                            <p className="member-position">{member.position}</p>
                                            <div className="member-details">
                                                <span className="experience">Experience: {member.experience}</span>
                                                <span className="specialty">Specialty: {member.specialty}</span>
                                            </div>
                                            <p className="member-description">{member.description}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                );

            case 'heritage':
                return (
                    <div className="tab-content">
                        <div className="heritage-section">
                            <div className="heritage-intro">
                                <h3>Our Heritage & Craftsmanship</h3>
                                <p>
                                    Jewelora's heritage is deeply rooted in the rich tradition of Sri Lankan jewelry 
                                    making, passed down through generations of master craftsmen. We honor these 
                                    traditions while embracing modern techniques and innovations.
                                </p>
                            </div>
                            
                            <div className="craftsmanship-features">
                                <div className="craft-feature">
                                    <div className="craft-icon">🔨</div>
                                    <h4>Traditional Techniques</h4>
                                    <p>We preserve age-old methods of jewelry making, ensuring each piece carries the legacy of our craft.</p>
                                </div>
                                <div className="craft-feature">
                                    <div className="craft-icon">💎</div>
                                    <h4>Premium Materials</h4>
                                    <p>Only the finest gemstones and precious metals are used, sourced from trusted suppliers worldwide.</p>
                                </div>
                                <div className="craft-feature">
                                    <div className="craft-icon">🎨</div>
                                    <h4>Artistic Vision</h4>
                                    <p>Every design is carefully crafted to balance aesthetic beauty with functional elegance.</p>
                                </div>
                                <div className="craft-feature">
                                    <div className="craft-icon">⚡</div>
                                    <h4>Modern Innovation</h4>
                                    <p>We integrate cutting-edge technology with traditional craftsmanship for superior results.</p>
                                </div>
                            </div>
                            
                            <div className="heritage-stats">
                                <div className="heritage-stat">
                                    <span className="stat-number">25+</span>
                                    <span className="stat-label">Years of Excellence</span>
                                </div>
                                <div className="heritage-stat">
                                    <span className="stat-number">10,000+</span>
                                    <span className="stat-label">Pieces Created</span>
                                </div>
                                <div className="heritage-stat">
                                    <span className="stat-number">50+</span>
                                    <span className="stat-label">Master Craftsmen</span>
                                </div>
                                <div className="heritage-stat">
                                    <span className="stat-number">15+</span>
                                    <span className="stat-label">International Awards</span>
                                </div>
                            </div>
                        </div>
                    </div>
                );

            default:
                return null;
        }
    };

    return (
        <div className="about-us-container">
            {/* Hero Section */}
            <div className="about-hero">
                <div className="hero-content">
                    <h1>About Jewelora</h1>
                    <p>Monarch of The Gold World - Crafting Excellence Since 1999</p>
                    <div className="hero-highlights">
                        <div className="highlight">
                            <span className="highlight-icon">👑</span>
                            <span className="highlight-text">Premium Quality</span>
                        </div>
                        <div className="highlight">
                            <span className="highlight-icon">🎨</span>
                            <span className="highlight-text">Artisan Crafted</span>
                        </div>
                        <div className="highlight">
                            <span className="highlight-icon">💎</span>
                            <span className="highlight-text">Ethical Sourcing</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tab Navigation */}
            <div className="tab-navigation">
                <div className="container">
                    <div className="tabs">
                        {tabs.map(tab => (
                            <button
                                key={tab.id}
                                className={`tab ${activeTab === tab.id ? 'active' : ''}`}
                                onClick={() => setActiveTab(tab.id)}
                            >
                                <span className="tab-icon">{tab.icon}</span>
                                <span className="tab-label">{tab.label}</span>
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Tab Content */}
            <div className="tab-content-container">
                <div className="container">
                    {renderContent()}
                </div>
            </div>

            {/* Call to Action */}
            <div className="cta-section">
                <div className="container">
                    <div className="cta-content">
                        <h2>Experience the Jewelora Difference</h2>
                        <p>Discover our collection of handcrafted jewelry and create your own custom pieces</p>
                        <div className="cta-buttons">
                            <button className="cta-btn primary">View Our Collection</button>
                            <button className="cta-btn secondary">Start Custom Design</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AboutUs;
