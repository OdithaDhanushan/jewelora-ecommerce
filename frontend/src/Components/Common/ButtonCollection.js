import React, { useState } from 'react';
import ShopButton from '../Common/ShopButton';
import './ButtonCollection.css';

const ButtonCollection = () => {
    const [copiedCode, setCopiedCode] = useState('');

    const buttonExamples = [
        {
            title: 'Primary Buttons',
            description: 'Main action buttons for important calls-to-action',
            buttons: [
                {
                    label: 'Shop Now',
                    props: { variant: 'primary', size: 'medium', icon: '🛒', to: '/products' },
                    code: `<ShopButton variant="primary" size="medium" icon="🛒" to="/products">Shop Now</ShopButton>`
                },
                {
                    label: 'Buy Now',
                    props: { variant: 'primary', size: 'large', icon: '💳', to: '/checkout' },
                    code: `<ShopButton variant="primary" size="large" icon="💳" to="/checkout">Buy Now</ShopButton>`
                },
                {
                    label: 'Add to Cart',
                    props: { variant: 'primary', size: 'medium', icon: '🛒', iconPosition: 'left' },
                    code: `<ShopButton variant="primary" size="medium" icon="🛒" iconPosition="left">Add to Cart</ShopButton>`
                }
            ]
        },
        {
            title: 'Hero Section Buttons',
            description: 'Special buttons for hero sections and landing pages',
            buttons: [
                {
                    label: 'Explore Collection',
                    props: { variant: 'hero', size: 'large', icon: '→', to: '/products' },
                    code: `<ShopButton variant="hero" size="large" icon="→" to="/products">Explore Collection</ShopButton>`
                },
                {
                    label: 'Start Designing',
                    props: { variant: 'hero', size: 'xl', icon: '🎨', iconPosition: 'left', to: '/customizer' },
                    code: `<ShopButton variant="hero" size="xl" icon="🎨" iconPosition="left" to="/customizer">Start Designing</ShopButton>`
                }
            ]
        },
        {
            title: 'Gradient Buttons',
            description: 'Beautiful gradient buttons for premium feel',
            buttons: [
                {
                    label: 'Premium Collection',
                    props: { variant: 'gradient-gold', size: 'large', icon: '👑', to: '/products?category=premium' },
                    code: `<ShopButton variant="gradient-gold" size="large" icon="👑" to="/products?category=premium">Premium Collection</ShopButton>`
                },
                {
                    label: 'Custom Design',
                    props: { variant: 'gradient-royal', size: 'medium', icon: '🎨', to: '/customizer' },
                    code: `<ShopButton variant="gradient-royal" size="medium" icon="🎨" to="/customizer">Custom Design</ShopButton>`
                },
                {
                    label: 'View Emerald Collection',
                    props: { variant: 'gradient-emerald', size: 'medium', icon: '💎', to: '/products?category=emerald' },
                    code: `<ShopButton variant="gradient-emerald" size="medium" icon="💎" to="/products?category=emerald">View Emerald Collection</ShopButton>`
                }
            ]
        },
        {
            title: 'Secondary Actions',
            description: 'Secondary buttons for supporting actions',
            buttons: [
                {
                    label: 'Learn More',
                    props: { variant: 'secondary', size: 'medium', icon: '📖', to: '/about' },
                    code: `<ShopButton variant="secondary" size="medium" icon="📖" to="/about">Learn More</ShopButton>`
                },
                {
                    label: 'View Details',
                    props: { variant: 'outline', size: 'medium', icon: '👁️', to: '/products' },
                    code: `<ShopButton variant="outline" size="medium" icon="👁️" to="/products">View Details</ShopButton>`
                },
                {
                    label: 'Contact Us',
                    props: { variant: 'ghost', size: 'medium', icon: '📞', to: '/contact' },
                    code: `<ShopButton variant="ghost" size="medium" icon="📞" to="/contact">Contact Us</ShopButton>`
                }
            ]
        },
        {
            title: 'Special Purpose Buttons',
            description: 'Buttons for specific actions and states',
            buttons: [
                {
                    label: 'Subscribe to Newsletter',
                    props: { variant: 'newsletter', size: 'medium', icon: '📧' },
                    code: `<ShopButton variant="newsletter" size="medium" icon="📧" onClick={handleSubscribe}>Subscribe to Newsletter</ShopButton>`
                },
                {
                    label: 'Download Catalog',
                    props: { variant: 'success', size: 'medium', icon: '📥', href: '/catalog.pdf', target: '_blank' },
                    code: `<ShopButton variant="success" size="medium" icon="📥" href="/catalog.pdf" target="_blank">Download Catalog</ShopButton>`
                },
                {
                    label: 'Special Offer',
                    props: { variant: 'warning', size: 'large', icon: '🎁', to: '/promotions' },
                    code: `<ShopButton variant="warning" size="large" icon="🎁" to="/promotions">Special Offer</ShopButton>`
                }
            ]
        },
        {
            title: 'Size Variations',
            description: 'Same button in different sizes',
            buttons: [
                {
                    label: 'Small',
                    props: { variant: 'primary', size: 'small', icon: '🛒' },
                    code: `<ShopButton variant="primary" size="small" icon="🛒">Small</ShopButton>`
                },
                {
                    label: 'Medium',
                    props: { variant: 'primary', size: 'medium', icon: '🛒' },
                    code: `<ShopButton variant="primary" size="medium" icon="🛒">Medium</ShopButton>`
                },
                {
                    label: 'Large',
                    props: { variant: 'primary', size: 'large', icon: '🛒' },
                    code: `<ShopButton variant="primary" size="large" icon="🛒">Large</ShopButton>`
                },
                {
                    label: 'Extra Large',
                    props: { variant: 'primary', size: 'xl', icon: '🛒' },
                    code: `<ShopButton variant="primary" size="xl" icon="🛒">Extra Large</ShopButton>`
                }
            ]
        },
        {
            title: 'Interactive States',
            description: 'Buttons showing different states',
            buttons: [
                {
                    label: 'Normal State',
                    props: { variant: 'primary', size: 'medium', icon: '✓' },
                    code: `<ShopButton variant="primary" size="medium" icon="✓">Normal State</ShopButton>`
                },
                {
                    label: 'Loading State',
                    props: { variant: 'primary', size: 'medium', loading: true },
                    code: `<ShopButton variant="primary" size="medium" loading={true}>Loading State</ShopButton>`
                },
                {
                    label: 'Disabled State',
                    props: { variant: 'primary', size: 'medium', disabled: true },
                    code: `<ShopButton variant="primary" size="medium" disabled={true}>Disabled State</ShopButton>`
                }
            ]
        }
    ];

    const quickActions = [
        { label: 'Shop All Products', to: '/products', variant: 'primary', icon: '🛒' },
        { label: 'Create Custom Design', to: '/customizer', variant: 'gradient-royal', icon: '🎨' },
        { label: 'View Cart', to: '/cart', variant: 'secondary', icon: '🛍️' },
        { label: 'My Account', to: '/dashboard', variant: 'outline', icon: '👤' },
        { label: 'Contact Support', to: '/contact', variant: 'ghost', icon: '💬' },
        { label: 'Special Offers', to: '/promotions', variant: 'warning', icon: '🎁' }
    ];

    const copyToClipboard = (code, label) => {
        navigator.clipboard.writeText(code);
        setCopiedCode(label);
        setTimeout(() => setCopiedCode(''), 2000);
    };

    return (
        <div className="button-collection">
            <div className="collection-header">
                <h1>🛒 Button Collection</h1>
                <p>All available buttons for your Jewelora application. Click any button to see it in action, or copy the code to use it in your components.</p>
            </div>

            {/* Quick Actions */}
            <section className="quick-actions">
                <h2>Quick Actions</h2>
                <div className="quick-actions-grid">
                    {quickActions.map((action, index) => (
                        <ShopButton
                            key={index}
                            to={action.to}
                            variant={action.variant}
                            size="medium"
                            icon={action.icon}
                        >
                            {action.label}
                        </ShopButton>
                    ))}
                </div>
            </section>

            {/* Button Categories */}
            {buttonExamples.map((category, categoryIndex) => (
                <section key={categoryIndex} className="button-category">
                    <div className="category-header">
                        <h2>{category.title}</h2>
                        <p>{category.description}</p>
                    </div>
                    <div className="buttons-showcase">
                        {category.buttons.map((button, buttonIndex) => (
                            <div key={buttonIndex} className="button-demo">
                                <div className="button-preview">
                                    <ShopButton {...button.props}>
                                        {button.label}
                                    </ShopButton>
                                </div>
                                <div className="button-info">
                                    <h4>{button.label}</h4>
                                    <div className="button-code">
                                        <code>{button.code}</code>
                                        <button
                                            className="copy-btn"
                                            onClick={() => copyToClipboard(button.code, button.label)}
                                            title="Copy code"
                                        >
                                            {copiedCode === button.label ? '✓' : '📋'}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            ))}

            {/* Usage Guide */}
            <section className="usage-guide">
                <h2>📚 Usage Guide</h2>
                <div className="guide-content">
                    <div className="guide-section">
                        <h3>Basic Usage</h3>
                        <code>
                            {`import ShopButton from '../Common/ShopButton';

// Basic button
<ShopButton variant="primary" size="medium">
    Click Me
</ShopButton>

// Button with navigation
<ShopButton to="/products" variant="primary" icon="🛒">
    Shop Now
</ShopButton>

// Button with click handler
<ShopButton onClick={handleClick} variant="secondary">
    Custom Action
</ShopButton>`}
                        </code>
                    </div>
                    
                    <div className="guide-section">
                        <h3>Available Props</h3>
                        <ul>
                            <li><strong>variant:</strong> primary, secondary, success, warning, outline, ghost, hero, shop-now, newsletter, gradient-gold, gradient-emerald, gradient-royal</li>
                            <li><strong>size:</strong> small, medium, large, xl</li>
                            <li><strong>icon:</strong> Any emoji or icon character</li>
                            <li><strong>iconPosition:</strong> left, right (default: right)</li>
                            <li><strong>to:</strong> Internal navigation link</li>
                            <li><strong>href:</strong> External link</li>
                            <li><strong>onClick:</strong> Click handler function</li>
                            <li><strong>loading:</strong> Show loading state</li>
                            <li><strong>disabled:</strong> Disable the button</li>
                        </ul>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default ButtonCollection;