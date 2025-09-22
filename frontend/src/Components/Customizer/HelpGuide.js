import React, { useState } from 'react';
import './HelpGuide.css';

const HelpGuide = ({ onClose }) => {
    const [activeTab, setActiveTab] = useState('getting-started');

    const tabs = [
        { id: 'getting-started', label: 'Getting Started', icon: '🚀' },
        { id: 'tools', label: 'Tools Guide', icon: '🛠️' },
        { id: 'templates', label: 'Templates', icon: '📋' },
        { id: 'export', label: 'Export & Save', icon: '💾' },
        { id: 'tips', label: 'Pro Tips', icon: '💡' }
    ];

    const content = {
        'getting-started': (
            <div className="help-content">
                <h3>Welcome to the Design Customizer! 🎨</h3>
                <p>Create stunning custom designs and download them as PNG files to share with designers or use in your projects.</p>
                
                <div className="feature-list">
                    <div className="feature-item">
                        <span className="feature-icon">🖌️</span>
                        <div>
                            <h4>Drawing Tools</h4>
                            <p>Use brushes and erasers to create freehand designs</p>
                        </div>
                    </div>
                    
                    <div className="feature-item">
                        <span className="feature-icon">📝</span>
                        <div>
                            <h4>Text & Typography</h4>
                            <p>Add custom text with various fonts and sizes</p>
                        </div>
                    </div>
                    
                    <div className="feature-item">
                        <span className="feature-icon">🔷</span>
                        <div>
                            <h4>Shapes & Elements</h4>
                            <p>Insert rectangles, circles, and lines</p>
                        </div>
                    </div>
                    
                    <div className="feature-item">
                        <span className="feature-icon">🖼️</span>
                        <div>
                            <h4>Image Upload</h4>
                            <p>Upload your own images to incorporate into designs</p>
                        </div>
                    </div>
                </div>
            </div>
        ),
        
        'tools': (
            <div className="help-content">
                <h3>Tools Guide 🛠️</h3>
                
                <div className="tool-guide">
                    <div className="tool-section">
                        <h4>🖌️ Brush Tool</h4>
                        <ul>
                            <li>Click and drag to draw freehand</li>
                            <li>Adjust brush size with the slider</li>
                            <li>Change colors using the color picker</li>
                            <li>Use preset colors for quick access</li>
                        </ul>
                    </div>
                    
                    <div className="tool-section">
                        <h4>🧽 Eraser Tool</h4>
                        <ul>
                            <li>Click and drag to erase parts of your design</li>
                            <li>Adjust eraser size with the slider</li>
                            <li>Perfect for fine-tuning and corrections</li>
                        </ul>
                    </div>
                    
                    <div className="tool-section">
                        <h4>📝 Text Tool</h4>
                        <ul>
                            <li>Type your text in the input field</li>
                            <li>Choose from different fonts</li>
                            <li>Adjust font size (12px - 72px)</li>
                            <li>Select text color</li>
                            <li>Click "Add Text" to place on canvas</li>
                        </ul>
                    </div>
                    
                    <div className="tool-section">
                        <h4>🔷 Shape Tools</h4>
                        <ul>
                            <li><strong>Rectangle:</strong> Creates rectangular shapes</li>
                            <li><strong>Circle:</strong> Creates circular shapes</li>
                            <li><strong>Line:</strong> Creates straight lines</li>
                            <li>All shapes use the current color setting</li>
                        </ul>
                    </div>
                </div>
            </div>
        ),
        
        'templates': (
            <div className="help-content">
                <h3>Using Templates 📋</h3>
                <p>Templates provide a great starting point for your designs. Choose from various categories:</p>
                
                <div className="template-categories">
                    <div className="category">
                        <h4>💎 Jewelry Templates</h4>
                        <p>Perfect for jewelry designs, accessories, and luxury items</p>
                    </div>
                    
                    <div className="category">
                        <h4>🏢 Business Templates</h4>
                        <p>Professional logos, business cards, and corporate designs</p>
                    </div>
                    
                    <div className="category">
                        <h4>🎉 Event Templates</h4>
                        <p>Wedding invitations, party flyers, and special occasions</p>
                    </div>
                    
                    <div className="category">
                        <h4>📱 Social Media Templates</h4>
                        <p>Instagram posts, Facebook covers, and social content</p>
                    </div>
                    
                    <div className="category">
                        <h4>📢 Marketing Templates</h4>
                        <p>Promotional flyers, advertisements, and marketing materials</p>
                    </div>
                </div>
                
                <div className="template-tips">
                    <h4>💡 Template Tips:</h4>
                    <ul>
                        <li>Click "Templates" to browse available designs</li>
                        <li>Select a template to start with a pre-made design</li>
                        <li>Customize templates with your own elements</li>
                        <li>Choose "Start from Blank" for complete creative freedom</li>
                    </ul>
                </div>
            </div>
        ),
        
        'export': (
            <div className="help-content">
                <h3>Export & Save Options 💾</h3>
                
                <div className="export-options">
                    <div className="export-option">
                        <h4>📥 Export as PNG</h4>
                        <p>Download your design as a high-quality PNG image file. Perfect for:</p>
                        <ul>
                            <li>Sharing with designers</li>
                            <li>Using in presentations</li>
                            <li>Printing or digital use</li>
                            <li>Social media posts</li>
                        </ul>
                    </div>
                    
                    <div className="export-option">
                        <h4>💾 Save Design</h4>
                        <p>Save your work to continue editing later. Your designs are stored locally and include:</p>
                        <ul>
                            <li>All canvas elements</li>
                            <li>Text and shapes</li>
                            <li>Uploaded images</li>
                            <li>Canvas size settings</li>
                        </ul>
                    </div>
                    
                    <div className="export-option">
                        <h4>📂 Load Saved Designs</h4>
                        <p>Access your previously saved designs from the sidebar. Click "Load" to continue editing.</p>
                    </div>
                </div>
                
                <div className="canvas-settings">
                    <h4>🎨 Canvas Settings</h4>
                    <p>Customize your canvas size for different purposes:</p>
                    <ul>
                        <li><strong>Social Media:</strong> 1080x1080px (Instagram), 1200x630px (Facebook)</li>
                        <li><strong>Print:</strong> 300 DPI recommended for high quality</li>
                        <li><strong>Web:</strong> 72 DPI for fast loading</li>
                        <li><strong>Custom:</strong> Set any size between 200x200px and 2000x2000px</li>
                    </ul>
                </div>
            </div>
        ),
        
        'tips': (
            <div className="help-content">
                <h3>Pro Tips for Better Designs 💡</h3>
                
                <div className="tips-grid">
                    <div className="tip-card">
                        <h4>🎨 Color Harmony</h4>
                        <p>Use complementary colors and maintain consistency throughout your design. The color presets are carefully chosen for harmony.</p>
                    </div>
                    
                    <div className="tip-card">
                        <h4>📏 Spacing & Balance</h4>
                        <p>Leave adequate white space around elements. Use the grid and alignment tools to create balanced compositions.</p>
                    </div>
                    
                    <div className="tip-card">
                        <h4>🔤 Typography</h4>
                        <p>Choose fonts that match your design's mood. Use larger fonts for headlines and smaller ones for body text.</p>
                    </div>
                    
                    <div className="tip-card">
                        <h4>🖼️ Image Quality</h4>
                        <p>Upload high-resolution images for best results. Consider the aspect ratio when placing images on your canvas.</p>
                    </div>
                    
                    <div className="tip-card">
                        <h4>↶↷ Undo/Redo</h4>
                        <p>Don't be afraid to experiment! Use undo/redo to try different approaches without losing your work.</p>
                    </div>
                    
                    <div className="tip-card">
                        <h4>💾 Save Frequently</h4>
                        <p>Save your work regularly to avoid losing progress. You can always go back to previous versions.</p>
                    </div>
                </div>
                
                <div className="workflow-tips">
                    <h4>🔄 Recommended Workflow:</h4>
                    <ol>
                        <li>Choose a template or start from blank</li>
                        <li>Set your canvas size for the intended use</li>
                        <li>Add background elements and shapes</li>
                        <li>Insert text and typography</li>
                        <li>Upload and position images</li>
                        <li>Fine-tune with brushes and erasers</li>
                        <li>Save your work</li>
                        <li>Export as PNG when ready</li>
                    </ol>
                </div>
            </div>
        )
    };

    return (
        <div className="help-overlay">
            <div className="help-modal">
                <div className="help-header">
                    <h2>🎨 Design Customizer Help</h2>
                    <button className="close-btn" onClick={onClose}>✕</button>
                </div>
                
                <div className="help-tabs">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            className={`help-tab ${activeTab === tab.id ? 'active' : ''}`}
                            onClick={() => setActiveTab(tab.id)}
                        >
                            <span className="tab-icon">{tab.icon}</span>
                            <span className="tab-label">{tab.label}</span>
                        </button>
                    ))}
                </div>
                
                <div className="help-body">
                    {content[activeTab]}
                </div>
                
                <div className="help-footer">
                    <button className="help-close-btn" onClick={onClose}>
                        Got it! Let's start designing
                    </button>
                </div>
            </div>
        </div>
    );
};

export default HelpGuide;
