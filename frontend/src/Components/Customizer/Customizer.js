import React, { useState, useRef, useEffect, useCallback } from 'react';
import './Customizer.css';
import Templates from './Templates';
import HelpGuide from './HelpGuide';

const Customizer = () => {
    const canvasRef = useRef(null);
    const fileInputRef = useRef(null);
    const [canvas, setCanvas] = useState(null);
    const [ctx, setCtx] = useState(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [currentTool, setCurrentTool] = useState('brush');
    const [currentColor, setCurrentColor] = useState('#000000');
    const [brushSize, setBrushSize] = useState(5);
    const [textInput, setTextInput] = useState('');
    const [fontSize, setFontSize] = useState(24);
    const [fontFamily, setFontFamily] = useState('Arial');
    const [textColor, setTextColor] = useState('#000000');
    const [shapes, setShapes] = useState([]);
    const [texts, setTexts] = useState([]);
    const [images, setImages] = useState([]);
    const [history, setHistory] = useState([]);
    const [historyIndex, setHistoryIndex] = useState(-1);
    const [canvasSize, setCanvasSize] = useState({ width: 800, height: 600 });
    const [showTemplates, setShowTemplates] = useState(false);
    const [showHelp, setShowHelp] = useState(false);

    // Initialize canvas
    useEffect(() => {
        const canvasElement = canvasRef.current;
        if (canvasElement) {
            const context = canvasElement.getContext('2d');
            setCanvas(canvasElement);
            setCtx(context);
            
            // Set canvas size
            canvasElement.width = canvasSize.width;
            canvasElement.height = canvasSize.height;
            
            // Fill with white background
            context.fillStyle = '#ffffff';
            context.fillRect(0, 0, canvasSize.width, canvasSize.height);
            
            // Save initial state
            const imageData = context.getImageData(0, 0, canvasElement.width, canvasElement.height);
            setHistory([imageData]);
            setHistoryIndex(0);
        }
    }, [canvasSize]);

    // Save current canvas state to history
    const saveToHistory = useCallback(() => {
        if (!canvas) return;
        
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const newHistory = history.slice(0, historyIndex + 1);
        newHistory.push(imageData);
        
        // Limit history to 20 states
        if (newHistory.length > 20) {
            newHistory.shift();
        } else {
            setHistoryIndex(historyIndex + 1);
        }
        
        setHistory(newHistory);
    }, [canvas, ctx, history, historyIndex]);

    // Undo functionality
    const undo = () => {
        if (historyIndex > 0) {
            const newIndex = historyIndex - 1;
            setHistoryIndex(newIndex);
            ctx.putImageData(history[newIndex], 0, 0);
        }
    };

    // Redo functionality
    const redo = () => {
        if (historyIndex < history.length - 1) {
            const newIndex = historyIndex + 1;
            setHistoryIndex(newIndex);
            ctx.putImageData(history[newIndex], 0, 0);
        }
    };

    // Drawing functions
    const startDrawing = (e) => {
        if (currentTool === 'brush' || currentTool === 'eraser') {
            setIsDrawing(true);
            const rect = canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            ctx.beginPath();
            ctx.moveTo(x, y);
        }
    };

    const draw = (e) => {
        if (!isDrawing) return;
        
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        if (currentTool === 'brush') {
            ctx.globalCompositeOperation = 'source-over';
            ctx.strokeStyle = currentColor;
            ctx.lineWidth = brushSize;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
        } else if (currentTool === 'eraser') {
            ctx.globalCompositeOperation = 'destination-out';
            ctx.lineWidth = brushSize;
        }
        
        ctx.lineTo(x, y);
        ctx.stroke();
    };

    const stopDrawing = () => {
        if (isDrawing) {
            setIsDrawing(false);
            saveToHistory();
        }
    };

    // Add text to canvas
    const addText = () => {
        if (!textInput.trim()) return;
        
        const textObj = {
            id: Date.now(),
            text: textInput,
            x: canvasSize.width / 2 - 50,
            y: canvasSize.height / 2,
            fontSize,
            fontFamily,
            color: textColor
        };
        
        setTexts([...texts, textObj]);
        drawTextOnCanvas(textObj);
        setTextInput('');
        saveToHistory();
    };

    const drawTextOnCanvas = (textObj) => {
        ctx.font = `${textObj.fontSize}px ${textObj.fontFamily}`;
        ctx.fillStyle = textObj.color;
        ctx.fillText(textObj.text, textObj.x, textObj.y);
    };

    // Add shapes
    const addShape = (shapeType) => {
        const shape = {
            id: Date.now(),
            type: shapeType,
            x: canvasSize.width / 2 - 50,
            y: canvasSize.height / 2 - 50,
            width: 100,
            height: 100,
            color: currentColor,
            strokeWidth: 2
        };
        
        setShapes([...shapes, shape]);
        drawShapeOnCanvas(shape);
        saveToHistory();
    };

    const drawShapeOnCanvas = (shape) => {
        ctx.strokeStyle = shape.color;
        ctx.lineWidth = shape.strokeWidth;
        ctx.fillStyle = shape.color;
        
        switch (shape.type) {
            case 'rectangle':
                ctx.strokeRect(shape.x, shape.y, shape.width, shape.height);
                break;
            case 'circle':
                ctx.beginPath();
                ctx.arc(shape.x + shape.width/2, shape.y + shape.height/2, shape.width/2, 0, 2 * Math.PI);
                ctx.stroke();
                break;
            case 'line':
                ctx.beginPath();
                ctx.moveTo(shape.x, shape.y);
                ctx.lineTo(shape.x + shape.width, shape.y + shape.height);
                ctx.stroke();
                break;
            default:
                break;
        }
    };

    // Handle image upload
    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                const img = new Image();
                img.onload = () => {
                    const imageObj = {
                        id: Date.now(),
                        src: event.target.result,
                        x: canvasSize.width / 2 - img.width / 2,
                        y: canvasSize.height / 2 - img.height / 2,
                        width: img.width,
                        height: img.height
                    };
                    
                    setImages([...images, imageObj]);
                    ctx.drawImage(img, imageObj.x, imageObj.y);
                    saveToHistory();
                };
                img.src = event.target.result;
            };
            reader.readAsDataURL(file);
        }
    };

    // Clear canvas
    const clearCanvas = () => {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvasSize.width, canvasSize.height);
        setShapes([]);
        setTexts([]);
        setImages([]);
        saveToHistory();
    };

    // Export as PNG
    const exportAsPNG = () => {
        const link = document.createElement('a');
        link.download = `custom-design-${Date.now()}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
    };

    // Save design to localStorage
    const saveDesign = () => {
        const designData = {
            canvasData: canvas.toDataURL(),
            shapes,
            texts,
            images,
            canvasSize,
            timestamp: Date.now()
        };
        
        const savedDesigns = JSON.parse(localStorage.getItem('savedDesigns') || '[]');
        savedDesigns.push(designData);
        localStorage.setItem('savedDesigns', JSON.stringify(savedDesigns));
        alert('Design saved successfully!');
    };

    // Load design from localStorage
    const loadDesign = (designData) => {
        const img = new Image();
        img.onload = () => {
            ctx.clearRect(0, 0, canvasSize.width, canvasSize.height);
            ctx.drawImage(img, 0, 0);
            setShapes(designData.shapes || []);
            setTexts(designData.texts || []);
            setImages(designData.images || []);
            saveToHistory();
        };
        img.src = designData.canvasData;
    };

    // Get saved designs
    const getSavedDesigns = () => {
        return JSON.parse(localStorage.getItem('savedDesigns') || '[]');
    };

    // Handle template selection
    const handleTemplateSelect = (template) => {
        if (template) {
            // Load template design
            const img = new Image();
            img.onload = () => {
                ctx.clearRect(0, 0, canvasSize.width, canvasSize.height);
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(0, 0, canvasSize.width, canvasSize.height);
                
                // Scale and center the template
                const scale = Math.min(canvasSize.width / img.width, canvasSize.height / img.height);
                const x = (canvasSize.width - img.width * scale) / 2;
                const y = (canvasSize.height - img.height * scale) / 2;
                
                ctx.drawImage(img, x, y, img.width * scale, img.height * scale);
                saveToHistory();
            };
            img.src = template.thumbnail;
        } else {
            // Start from blank
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvasSize.width, canvasSize.height);
            saveToHistory();
        }
        setShowTemplates(false);
    };

    return (
        <div className="customizer-container">
            <div className="customizer-header">
                <h1>🎨 Design Customizer</h1>
                <p>Create your own custom designs and download them as PNG files</p>
                <button className="help-btn" onClick={() => setShowHelp(true)}>
                    ❓ Need Help?
                </button>
            </div>

            <div className="customizer-main">
                {/* Toolbar */}
                <div className="toolbar">
                    <div className="tool-section">
                        <h3>Tools</h3>
                        <div className="tool-buttons">
                            <button 
                                className={`tool-btn ${currentTool === 'brush' ? 'active' : ''}`}
                                onClick={() => setCurrentTool('brush')}
                            >
                                🖌️ Brush
                            </button>
                            <button 
                                className={`tool-btn ${currentTool === 'eraser' ? 'active' : ''}`}
                                onClick={() => setCurrentTool('eraser')}
                            >
                                🧽 Eraser
                            </button>
                            <button 
                                className={`tool-btn ${currentTool === 'text' ? 'active' : ''}`}
                                onClick={() => setCurrentTool('text')}
                            >
                                📝 Text
                            </button>
                        </div>
                    </div>

                    <div className="tool-section">
                        <h3>Colors</h3>
                        <div className="color-picker">
                            <input 
                                type="color" 
                                value={currentColor}
                                onChange={(e) => setCurrentColor(e.target.value)}
                            />
                            <div className="color-presets">
                                {['#000000', '#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF', '#FFFFFF'].map(color => (
                                    <button 
                                        key={color}
                                        className="color-preset"
                                        style={{ backgroundColor: color }}
                                        onClick={() => setCurrentColor(color)}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="tool-section">
                        <h3>Brush Size</h3>
                        <input 
                            type="range" 
                            min="1" 
                            max="50" 
                            value={brushSize}
                            onChange={(e) => setBrushSize(e.target.value)}
                        />
                        <span>{brushSize}px</span>
                    </div>

                    <div className="tool-section">
                        <h3>Shapes</h3>
                        <div className="shape-buttons">
                            <button onClick={() => addShape('rectangle')}>⬜ Rectangle</button>
                            <button onClick={() => addShape('circle')}>⭕ Circle</button>
                            <button onClick={() => addShape('line')}>📏 Line</button>
                        </div>
                    </div>

                    <div className="tool-section">
                        <h3>Text Options</h3>
                        <input 
                            type="text" 
                            placeholder="Enter text..."
                            value={textInput}
                            onChange={(e) => setTextInput(e.target.value)}
                        />
                        <div className="text-controls">
                            <input 
                                type="range" 
                                min="12" 
                                max="72" 
                                value={fontSize}
                                onChange={(e) => setFontSize(e.target.value)}
                            />
                            <span>{fontSize}px</span>
                            <select value={fontFamily} onChange={(e) => setFontFamily(e.target.value)}>
                                <option value="Arial">Arial</option>
                                <option value="Times New Roman">Times New Roman</option>
                                <option value="Courier New">Courier New</option>
                                <option value="Georgia">Georgia</option>
                                <option value="Verdana">Verdana</option>
                            </select>
                            <input 
                                type="color" 
                                value={textColor}
                                onChange={(e) => setTextColor(e.target.value)}
                            />
                        </div>
                        <button onClick={addText} disabled={!textInput.trim()}>
                            Add Text
                        </button>
                    </div>

                    <div className="tool-section">
                        <h3>Actions</h3>
                        <div className="action-buttons">
                            <button onClick={() => setShowTemplates(true)}>📋 Templates</button>
                            <button onClick={undo} disabled={historyIndex <= 0}>↶ Undo</button>
                            <button onClick={redo} disabled={historyIndex >= history.length - 1}>↷ Redo</button>
                            <button onClick={clearCanvas}>🗑️ Clear</button>
                            <button onClick={exportAsPNG}>💾 Export PNG</button>
                            <button onClick={saveDesign}>💾 Save Design</button>
                        </div>
                    </div>

                    <div className="tool-section">
                        <h3>Upload Image</h3>
                        <input 
                            ref={fileInputRef}
                            type="file" 
                            accept="image/*"
                            onChange={handleImageUpload}
                            style={{ display: 'none' }}
                        />
                        <button onClick={() => fileInputRef.current?.click()}>
                            📁 Upload Image
                        </button>
                    </div>

                    <div className="tool-section">
                        <h3>Canvas Size</h3>
                        <div className="canvas-size-controls">
                            <label>
                                Width: 
                                <input 
                                    type="number" 
                                    value={canvasSize.width}
                                    onChange={(e) => setCanvasSize({...canvasSize, width: parseInt(e.target.value)})}
                                    min="200"
                                    max="2000"
                                />
                            </label>
                            <label>
                                Height: 
                                <input 
                                    type="number" 
                                    value={canvasSize.height}
                                    onChange={(e) => setCanvasSize({...canvasSize, height: parseInt(e.target.value)})}
                                    min="200"
                                    max="2000"
                                />
                            </label>
                        </div>
                    </div>
                </div>

                {/* Canvas Area */}
                <div className="canvas-container">
                    <canvas
                        ref={canvasRef}
                        className="customizer-canvas"
                        onMouseDown={startDrawing}
                        onMouseMove={draw}
                        onMouseUp={stopDrawing}
                        onMouseLeave={stopDrawing}
                    />
                </div>

                {/* Saved Designs */}
                <div className="saved-designs">
                    <h3>Saved Designs</h3>
                    <div className="designs-grid">
                        {getSavedDesigns().map((design, index) => (
                            <div key={index} className="saved-design-item">
                                <img 
                                    src={design.canvasData} 
                                    alt={`Saved design ${index + 1}`}
                                    onClick={() => loadDesign(design)}
                                />
                                <button onClick={() => loadDesign(design)}>Load</button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
            
            {/* Templates Modal */}
            {showTemplates && (
                <Templates 
                    onSelectTemplate={handleTemplateSelect}
                    onClose={() => setShowTemplates(false)}
                />
            )}
            
            {/* Help Guide Modal */}
            {showHelp && (
                <HelpGuide 
                    onClose={() => setShowHelp(false)}
                />
            )}
        </div>
    );
};

export default Customizer;
