import React, { useState } from 'react';
import './ContactUs.css';

const ContactUs = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: '',
        inquiryType: 'general'
    });

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitStatus, setSubmitStatus] = useState(null);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        
        // Simulate form submission
        setTimeout(() => {
            setIsSubmitting(false);
            setSubmitStatus('success');
            setFormData({
                name: '',
                email: '',
                phone: '',
                subject: '',
                message: '',
                inquiryType: 'general'
            });
        }, 2000);
    };

    const contactInfo = [
        {
            icon: '📍',
            title: 'Visit Our Showroom',
            details: ['123 Jewelry Street', 'Downtown District', 'Colombo 03, Sri Lanka'],
            action: 'Get Directions'
        },
        {
            icon: '📞',
            title: 'Call Us',
            details: ['+94 11 234 5678', '+94 77 123 4567'],
            action: 'Call Now'
        },
        {
            icon: '✉️',
            title: 'Email Us',
            details: ['info@jewelora.com', 'support@jewelora.com'],
            action: 'Send Email'
        },
        {
            icon: '🕒',
            title: 'Business Hours',
            details: ['Mon - Fri: 9:00 AM - 7:00 PM', 'Sat: 9:00 AM - 5:00 PM', 'Sun: 10:00 AM - 4:00 PM'],
            action: 'View Hours'
        }
    ];

    const inquiryTypes = [
        { value: 'general', label: 'General Inquiry' },
        { value: 'custom', label: 'Custom Design' },
        { value: 'repair', label: 'Jewelry Repair' },
        { value: 'appraisal', label: 'Jewelry Appraisal' },
        { value: 'wholesale', label: 'Wholesale Inquiry' },
        { value: 'complaint', label: 'Complaint' }
    ];

    return (
        <div className="contact-us-container">
            {/* Hero Section */}
            <div className="contact-hero">
                <div className="hero-content">
                    <h1>Get in Touch with Jewelora</h1>
                    <p>We're here to help you find the perfect piece or answer any questions you may have</p>
                    <div className="hero-stats">
                        <div className="stat">
                            <span className="stat-number">15+</span>
                            <span className="stat-label">Years Experience</span>
                        </div>
                        <div className="stat">
                            <span className="stat-number">10K+</span>
                            <span className="stat-label">Happy Customers</span>
                        </div>
                        <div className="stat">
                            <span className="stat-number">24/7</span>
                            <span className="stat-label">Customer Support</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Contact Information Cards */}
            <div className="contact-info-section">
                <div className="container">
                    <h2>How Can We Help You?</h2>
                    <div className="contact-cards">
                        {contactInfo.map((info, index) => (
                            <div key={index} className="contact-card">
                                <div className="card-icon">{info.icon}</div>
                                <h3>{info.title}</h3>
                                <div className="card-details">
                                    {info.details.map((detail, idx) => (
                                        <p key={idx}>{detail}</p>
                                    ))}
                                </div>
                                <button className="card-action">{info.action}</button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Contact Form Section */}
            <div className="contact-form-section">
                <div className="container">
                    <div className="form-container">
                        <div className="form-header">
                            <h2>Send Us a Message</h2>
                            <p>Fill out the form below and we'll get back to you within 24 hours</p>
                        </div>

                        {submitStatus === 'success' && (
                            <div className="success-message">
                                <span className="success-icon">✅</span>
                                <h3>Message Sent Successfully!</h3>
                                <p>Thank you for contacting us. We'll get back to you soon.</p>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="contact-form">
                            <div className="form-row">
                                <div className="form-group">
                                    <label htmlFor="name">Full Name *</label>
                                    <input
                                        type="text"
                                        id="name"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleInputChange}
                                        required
                                        placeholder="Enter your full name"
                                    />
                                </div>
                                <div className="form-group">
                                    <label htmlFor="email">Email Address *</label>
                                    <input
                                        type="email"
                                        id="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleInputChange}
                                        required
                                        placeholder="Enter your email"
                                    />
                                </div>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label htmlFor="phone">Phone Number</label>
                                    <input
                                        type="tel"
                                        id="phone"
                                        name="phone"
                                        value={formData.phone}
                                        onChange={handleInputChange}
                                        placeholder="Enter your phone number"
                                    />
                                </div>
                                <div className="form-group">
                                    <label htmlFor="inquiryType">Inquiry Type *</label>
                                    <select
                                        id="inquiryType"
                                        name="inquiryType"
                                        value={formData.inquiryType}
                                        onChange={handleInputChange}
                                        required
                                    >
                                        {inquiryTypes.map(type => (
                                            <option key={type.value} value={type.value}>
                                                {type.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="form-group">
                                <label htmlFor="subject">Subject *</label>
                                <input
                                    type="text"
                                    id="subject"
                                    name="subject"
                                    value={formData.subject}
                                    onChange={handleInputChange}
                                    required
                                    placeholder="What is this about?"
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="message">Message *</label>
                                <textarea
                                    id="message"
                                    name="message"
                                    value={formData.message}
                                    onChange={handleInputChange}
                                    required
                                    rows="6"
                                    placeholder="Tell us more about your inquiry..."
                                />
                            </div>

                            <button 
                                type="submit" 
                                className="submit-btn"
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? (
                                    <>
                                        <span className="spinner"></span>
                                        Sending Message...
                                    </>
                                ) : (
                                    <>
                                        <span>📧</span>
                                        Send Message
                                    </>
                                )}
                            </button>
                        </form>
                    </div>
                </div>
            </div>

            {/* FAQ Section */}
            <div className="faq-section">
                <div className="container">
                    <h2>Frequently Asked Questions</h2>
                    <div className="faq-grid">
                        <div className="faq-item">
                            <h3>How long does custom jewelry take?</h3>
                            <p>Custom jewelry typically takes 2-4 weeks depending on complexity. We'll provide a detailed timeline when you place your order.</p>
                        </div>
                        <div className="faq-item">
                            <h3>Do you offer jewelry repair services?</h3>
                            <p>Yes! We provide professional jewelry repair services including resizing, stone replacement, and general maintenance.</p>
                        </div>
                        <div className="faq-item">
                            <h3>What is your return policy?</h3>
                            <p>We offer a 30-day return policy for all non-custom items. Custom pieces are non-returnable but come with our quality guarantee.</p>
                        </div>
                        <div className="faq-item">
                            <h3>Do you provide jewelry appraisals?</h3>
                            <p>Yes, we offer certified jewelry appraisals for insurance purposes. Appraisals are performed by certified gemologists.</p>
                        </div>
                        <div className="faq-item">
                            <h3>Can I visit your showroom?</h3>
                            <p>Absolutely! Our showroom is open Monday-Friday 9AM-7PM, Saturday 9AM-5PM, and Sunday 10AM-4PM. No appointment necessary.</p>
                        </div>
                        <div className="faq-item">
                            <h3>Do you offer wholesale pricing?</h3>
                            <p>Yes, we offer wholesale pricing for qualified retailers. Contact us for more information about our wholesale program.</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Map Section */}
            <div className="map-section">
                <div className="container">
                    <h2>Find Us</h2>
                    <div className="map-container">
                        <div className="map-placeholder">
                            <div className="map-icon">🗺️</div>
                            <h3>Interactive Map</h3>
                            <p>123 Jewelry Street, Downtown District</p>
                            <p>Colombo 03, Sri Lanka</p>
                            <button className="map-btn">Open in Google Maps</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ContactUs;
