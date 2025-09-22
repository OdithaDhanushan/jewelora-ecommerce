import React from 'react';
import './Templates.css';

const Templates = ({ onSelectTemplate, onClose }) => {
    const templates = [
        {
            id: 1,
            name: 'Jewelry Design',
            category: 'Jewelry',
            thumbnail: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDIwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjRkZGRkZGIiBzdHJva2U9IiNEREQiLz4KPGNpcmNsZSBjeD0iMTAwIiBjeT0iMTAwIiByPSI0MCIgZmlsbD0iI0ZGRkYwMCIgc3Ryb2tlPSIjRkZBNzAwIiBzdHJva2Utd2lkdGg9IjMiLz4KPGNpcmNsZSBjeD0iMTAwIiBjeT0iMTAwIiByPSIyMCIgZmlsbD0iI0ZGRkYwMCIgc3Ryb2tlPSIjRkZBNzAwIiBzdHJva2Utd2lkdGg9IjIiLz4KPC9zdmc+',
            description: 'Perfect for jewelry designs and accessories'
        },
        {
            id: 2,
            name: 'Logo Design',
            category: 'Business',
            thumbnail: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDIwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjRkZGRkZGIiBzdHJva2U9IiNEREQiLz4KPHJlY3QgeD0iNTAiIHk9IjUwIiB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iIzAwN0JGRiIgc3Ryb2tlPSIjMDA1NkIzIiBzdHJva2Utd2lkdGg9IjMiLz4KPHN2ZyB4PSI3NSIgeT0iNzUiIHdpZHRoPSI1MCIgaGVpZ2h0PSI1MCIgdmlld0JveD0iMCAwIDUwIDUwIiBmaWxsPSJub25lIj4KPHBhdGggZD0iTTI1IDVMMzUgMTVIMzVMMjUgMjVMMTUgMTVIMTVMMjUgNVoiIGZpbGw9IiNGRkZGRkYiLz4KPC9zdmc+Cjwvc3ZnPg==',
            description: 'Professional logo template'
        },
        {
            id: 3,
            name: 'Wedding Invitation',
            category: 'Events',
            thumbnail: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDIwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjRkZGRkZGIiBzdHJva2U9IiNEREQiLz4KPHJlY3QgeD0iMjAiIHk9IjIwIiB3aWR0aD0iMTYwIiBoZWlnaHQ9IjE2MCIgZmlsbD0iI0ZGRkZGRiIgc3Ryb2tlPSIjRkZBNzAwIiBzdHJva2Utd2lkdGg9IjIiLz4KPGNpcmNsZSBjeD0iMTAwIiBjeT0iNzAiIHI9IjE1IiBmaWxsPSIjRkZBNzAwIi8+Cjx0ZXh0IHg9IjEwMCIgeT0iMTIwIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjMzMzIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTIiPldlZGRpbmcgSW52aXRhdGlvbjwvdGV4dD4KPC9zdmc+',
            description: 'Elegant wedding invitation design'
        },
        {
            id: 4,
            name: 'Business Card',
            category: 'Business',
            thumbnail: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjEyMCIgdmlld0JveD0iMCAwIDIwMCAxMjAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMTIwIiBmaWxsPSIjRkZGRkZGIiBzdHJva2U9IiNEREQiLz4KPHJlY3QgeD0iMTAiIHk9IjEwIiB3aWR0aD0iMTgwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iIzAwN0JGRiIgc3Ryb2tlPSIjMDA1NkIzIiBzdHJva2Utd2lkdGg9IjIiLz4KPHN2ZyB4PSIyMCIgeT0iMjAiIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCIgdmlld0JveD0iMCAwIDQwIDQwIiBmaWxsPSJub25lIj4KPGNpcmNsZSBjeD0iMjAiIGN5PSIyMCIgcj0iMTUiIGZpbGw9IiNGRkZGRkYiLz4KPC9zdmc+Cjx0ZXh0IHg9IjcwIiB5PSI0MCIgZmlsbD0iI0ZGRkZGRiIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjE0IiBmb250LXdlaWdodD0iYm9sZCI+Sm9obiBEb2U8L3RleHQ+Cjx0ZXh0IHg9IjcwIiB5PSI2MCIgZmlsbD0iI0ZGRkZGRiIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjEwIj5CdXNpbmVzcyBDYXJkPC90ZXh0Pgo8L3N2Zz4=',
            description: 'Professional business card layout'
        },
        {
            id: 5,
            name: 'Social Media Post',
            category: 'Social',
            thumbnail: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDIwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjRkZGRkZGIiBzdHJva2U9IiNEREQiLz4KPHJlY3QgeD0iMTAiIHk9IjEwIiB3aWR0aD0iMTgwIiBoZWlnaHQ9IjE4MCIgZmlsbD0iIzY2N0VFQSIgc3Ryb2tlPSIjNTY2Q0Q4IiBzdHJva2Utd2lkdGg9IjIiLz4KPGNpcmNsZSBjeD0iMTAwIiBjeT0iNzAiIHI9IjIwIiBmaWxsPSIjRkZGRkZGIi8+Cjx0ZXh0IHg9IjEwMCIgeT0iMTMwIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjRkZGRkZGIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTIiPkZvbGxvdyBVczwvdGV4dD4KPC9zdmc+',
            description: 'Instagram/Facebook post template'
        },
        {
            id: 6,
            name: 'Flyer Design',
            category: 'Marketing',
            thumbnail: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDIwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjRkZGRkZGIiBzdHJva2U9IiNEREQiLz4KPHJlY3QgeD0iMTAiIHk9IjEwIiB3aWR0aD0iMTgwIiBoZWlnaHQ9IjE4MCIgZmlsbD0iIzI4QTc0NSIgc3Ryb2tlPSIjMjA3RTNDIiBzdHJva2Utd2lkdGg9IjIiLz4KPHN2ZyB4PSI3NSIgeT0iNjAiIHdpZHRoPSI1MCIgaGVpZ2h0PSI1MCIgdmlld0JveD0iMCAwIDUwIDUwIiBmaWxsPSJub25lIj4KPHBhdGggZD0iTTI1IDVMMzUgMTVIMzVMMjUgMjVMMTUgMTVIMTVMMjUgNVoiIGZpbGw9IiNGRkZGRkYiLz4KPC9zdmc+Cjx0ZXh0IHg9IjEwMCIgeT0iMTMwIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjRkZGRkZGIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTIiPk5ldyBQcm9kdWN0PC90ZXh0Pgo8L3N2Zz4=',
            description: 'Marketing flyer template'
        }
    ];

    const categories = ['All', 'Jewelry', 'Business', 'Events', 'Social', 'Marketing'];

    return (
        <div className="templates-overlay">
            <div className="templates-modal">
                <div className="templates-header">
                    <h2>🎨 Choose a Template</h2>
                    <button className="close-btn" onClick={onClose}>✕</button>
                </div>
                
                <div className="templates-categories">
                    {categories.map(category => (
                        <button key={category} className="category-btn">
                            {category}
                        </button>
                    ))}
                </div>
                
                <div className="templates-grid">
                    {templates.map(template => (
                        <div key={template.id} className="template-card">
                            <div className="template-thumbnail">
                                <img src={template.thumbnail} alt={template.name} />
                            </div>
                            <div className="template-info">
                                <h3>{template.name}</h3>
                                <p className="template-category">{template.category}</p>
                                <p className="template-description">{template.description}</p>
                                <button 
                                    className="use-template-btn"
                                    onClick={() => onSelectTemplate(template)}
                                >
                                    Use Template
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
                
                <div className="templates-footer">
                    <button className="blank-template-btn" onClick={() => onSelectTemplate(null)}>
                        Start from Blank
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Templates;
