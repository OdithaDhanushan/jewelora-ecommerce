import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import AdminNav from './AdminNav';
import './AdminComponents.css';

const ProductManagement = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [showAddModal, setShowAddModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);

    const [newProduct, setNewProduct] = useState({
        name: '',
        description: '',
        price: '',
        category: '',
        stock: '',
        images: [],
        isActive: true
    });

    const fetchProducts = React.useCallback(async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get('http://localhost:3000/api/admin/products', {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (response.data.success) {
                setProducts(response.data.data.products);
            }
        } catch (error) {
            console.error('Error fetching products:', error);
            toast.error('Failed to load products');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchProducts();
    }, [fetchProducts]);

    const handleDeleteProduct = async (productId) => {
        if (!window.confirm('Are you sure you want to delete this product?')) {
            return;
        }

        try {
            const token = localStorage.getItem('token');
            await axios.delete(`http://localhost:3000/api/admin/products/${productId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            toast.success('Product deleted successfully');
            fetchProducts();
        } catch (error) {
            console.error('Error deleting product:', error);
            toast.error('Failed to delete product');
        }
    };

    const handleToggleProductStatus = async (productId, currentStatus) => {
        try {
            const token = localStorage.getItem('token');
            await axios.patch(`http://localhost:3000/api/admin/products/${productId}/status`, {
                isActive: !currentStatus
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            toast.success(`Product ${!currentStatus ? 'activated' : 'deactivated'} successfully`);
            fetchProducts();
        } catch (error) {
            console.error('Error updating product status:', error);
            toast.error('Failed to update product status');
        }
    };

    const handleAddProduct = async (e) => {
        e.preventDefault();
        
        try {
            const token = localStorage.getItem('token');
            const response = await axios.post('http://localhost:3000/api/admin/products', newProduct, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (response.data.success) {
                toast.success('Product added successfully');
                setShowAddModal(false);
                setNewProduct({
                    name: '',
                    description: '',
                    price: '',
                    category: '',
                    stock: '',
                    images: [],
                    isActive: true
                });
                fetchProducts();
            }
        } catch (error) {
            console.error('Error adding product:', error);
            toast.error('Failed to add product');
        }
    };

    const handleEditProduct = async (e) => {
        e.preventDefault();
        
        try {
            const token = localStorage.getItem('token');
            const response = await axios.put(`http://localhost:3000/api/admin/products/${editingProduct._id}`, editingProduct, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (response.data.success) {
                toast.success('Product updated successfully');
                setEditingProduct(null);
                fetchProducts();
            }
        } catch (error) {
            console.error('Error updating product:', error);
            toast.error('Failed to update product');
        }
    };

    const filteredProducts = products.filter(product =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.description.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString();
    };

    if (loading) {
        return (
            <div className="admin-container">
                <div className="loading">Loading products...</div>
            </div>
        );
    }

    return (
        <div className="admin-layout">
            <AdminNav />
            <div className="admin-container">
            <div className="admin-header">
                <h1>Product Management</h1>
                <p>Manage your store's products and inventory</p>
            </div>

            <div className="admin-toolbar">
                <div className="search-box">
                    <input
                        type="text"
                        placeholder="Search products..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="toolbar-actions">
                    <button
                        className="btn btn-primary"
                        onClick={() => setShowAddModal(true)}
                    >
                        Add Product
                    </button>
                    <div className="stats-info">
                        Total Products: {products.length}
                    </div>
                </div>
            </div>

            <div className="admin-table-container">
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>Product</th>
                            <th>Category</th>
                            <th>Price</th>
                            <th>Stock</th>
                            <th>Created</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredProducts.map(product => (
                            <tr key={product._id}>
                                <td>
                                    <div className="product-info">
                                        <div className="product-image">
                                            {product.images && product.images.length > 0 ? (
                                                <img src={product.images[0]} alt={product.name} />
                                            ) : (
                                                <div className="no-image">📷</div>
                                            )}
                                        </div>
                                        <div>
                                            <div className="product-name">{product.name}</div>
                                            <div className="product-description">
                                                {product.description.substring(0, 50)}...
                                            </div>
                                        </div>
                                    </div>
                                </td>
                                <td>{product.category}</td>
                                <td>{formatCurrency(product.price)}</td>
                                <td>
                                    <span className={`stock-badge ${product.stock > 10 ? 'in-stock' : product.stock > 0 ? 'low-stock' : 'out-of-stock'}`}>
                                        {product.stock}
                                    </span>
                                </td>
                                <td>{formatDate(product.createdAt)}</td>
                                <td>
                                    <span className={`status-badge ${product.isActive ? 'active' : 'inactive'}`}>
                                        {product.isActive ? 'Active' : 'Inactive'}
                                    </span>
                                </td>
                                <td>
                                    <div className="action-buttons">
                                        <button
                                            className="btn btn-secondary"
                                            onClick={() => {
                                                setSelectedProduct(product);
                                                setShowModal(true);
                                            }}
                                        >
                                            View
                                        </button>
                                        <button
                                            className="btn btn-info"
                                            onClick={() => setEditingProduct(product)}
                                        >
                                            Edit
                                        </button>
                                        <button
                                            className={`btn ${product.isActive ? 'btn-warning' : 'btn-success'}`}
                                            onClick={() => handleToggleProductStatus(product._id, product.isActive)}
                                        >
                                            {product.isActive ? 'Deactivate' : 'Activate'}
                                        </button>
                                        <button
                                            className="btn btn-danger"
                                            onClick={() => handleDeleteProduct(product._id)}
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {filteredProducts.length === 0 && (
                <div className="no-data">
                    <p>No products found matching your search criteria.</p>
                </div>
            )}

            {/* Product Detail Modal */}
            {showModal && selectedProduct && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Product Details</h3>
                            <button
                                className="modal-close"
                                onClick={() => setShowModal(false)}
                            >
                                ×
                            </button>
                        </div>
                        <div className="modal-body">
                            <div className="product-details">
                                <div className="product-images">
                                    {selectedProduct.images && selectedProduct.images.length > 0 ? (
                                        selectedProduct.images.map((image, index) => (
                                            <img key={index} src={image} alt={`${selectedProduct.name} ${index + 1}`} />
                                        ))
                                    ) : (
                                        <div className="no-images">No images available</div>
                                    )}
                                </div>
                                <div className="detail-rows">
                                    <div className="detail-row">
                                        <label>Name:</label>
                                        <span>{selectedProduct.name}</span>
                                    </div>
                                    <div className="detail-row">
                                        <label>Description:</label>
                                        <span>{selectedProduct.description}</span>
                                    </div>
                                    <div className="detail-row">
                                        <label>Price:</label>
                                        <span>{formatCurrency(selectedProduct.price)}</span>
                                    </div>
                                    <div className="detail-row">
                                        <label>Category:</label>
                                        <span>{selectedProduct.category}</span>
                                    </div>
                                    <div className="detail-row">
                                        <label>Stock:</label>
                                        <span>{selectedProduct.stock}</span>
                                    </div>
                                    <div className="detail-row">
                                        <label>Created:</label>
                                        <span>{formatDate(selectedProduct.createdAt)}</span>
                                    </div>
                                    <div className="detail-row">
                                        <label>Status:</label>
                                        <span className={`status-badge ${selectedProduct.isActive ? 'active' : 'inactive'}`}>
                                            {selectedProduct.isActive ? 'Active' : 'Inactive'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Add Product Modal */}
            {showAddModal && (
                <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
                    <div className="modal-content large" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Add New Product</h3>
                            <button
                                className="modal-close"
                                onClick={() => setShowAddModal(false)}
                            >
                                ×
                            </button>
                        </div>
                        <div className="modal-body">
                            <form onSubmit={handleAddProduct}>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Product Name</label>
                                        <input
                                            type="text"
                                            value={newProduct.name}
                                            onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Category</label>
                                        <input
                                            type="text"
                                            value={newProduct.category}
                                            onChange={(e) => setNewProduct({...newProduct, category: e.target.value})}
                                            required
                                        />
                                    </div>
                                </div>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Price</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            value={newProduct.price}
                                            onChange={(e) => setNewProduct({...newProduct, price: e.target.value})}
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Stock</label>
                                        <input
                                            type="number"
                                            value={newProduct.stock}
                                            onChange={(e) => setNewProduct({...newProduct, stock: e.target.value})}
                                            required
                                        />
                                    </div>
                                </div>
                                <div className="form-group">
                                    <label>Description</label>
                                    <textarea
                                        value={newProduct.description}
                                        onChange={(e) => setNewProduct({...newProduct, description: e.target.value})}
                                        rows="4"
                                        required
                                    />
                                </div>
                                <div className="form-actions">
                                    <button type="button" className="btn btn-secondary" onClick={() => setShowAddModal(false)}>
                                        Cancel
                                    </button>
                                    <button type="submit" className="btn btn-primary">
                                        Add Product
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* Edit Product Modal */}
            {editingProduct && (
                <div className="modal-overlay" onClick={() => setEditingProduct(null)}>
                    <div className="modal-content large" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Edit Product</h3>
                            <button
                                className="modal-close"
                                onClick={() => setEditingProduct(null)}
                            >
                                ×
                            </button>
                        </div>
                        <div className="modal-body">
                            <form onSubmit={handleEditProduct}>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Product Name</label>
                                        <input
                                            type="text"
                                            value={editingProduct.name}
                                            onChange={(e) => setEditingProduct({...editingProduct, name: e.target.value})}
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Category</label>
                                        <input
                                            type="text"
                                            value={editingProduct.category}
                                            onChange={(e) => setEditingProduct({...editingProduct, category: e.target.value})}
                                            required
                                        />
                                    </div>
                                </div>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Price</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            value={editingProduct.price}
                                            onChange={(e) => setEditingProduct({...editingProduct, price: e.target.value})}
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Stock</label>
                                        <input
                                            type="number"
                                            value={editingProduct.stock}
                                            onChange={(e) => setEditingProduct({...editingProduct, stock: e.target.value})}
                                            required
                                        />
                                    </div>
                                </div>
                                <div className="form-group">
                                    <label>Description</label>
                                    <textarea
                                        value={editingProduct.description}
                                        onChange={(e) => setEditingProduct({...editingProduct, description: e.target.value})}
                                        rows="4"
                                        required
                                    />
                                </div>
                                <div className="form-actions">
                                    <button type="button" className="btn btn-secondary" onClick={() => setEditingProduct(null)}>
                                        Cancel
                                    </button>
                                    <button type="submit" className="btn btn-primary">
                                        Update Product
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
            </div>
        </div>
    );
};

export default ProductManagement;