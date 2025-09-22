import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ProductCard from './ProductCard';
import ProductFilters from './ProductFilters';
import './Products.css';

const ProductList = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filters, setFilters] = useState({
        category: '',
        minPrice: '',
        maxPrice: '',
        material: '',
        gemstone: '',
        sort: 'newest',
        search: '',
        page: 1
    });
    const [pagination, setPagination] = useState({});
    const [categories, setCategories] = useState({});

    useEffect(() => {
        fetchCategories();
    }, []);

    useEffect(() => {
        fetchProducts();
    }, [filters]); // eslint-disable-line react-hooks/exhaustive-deps

    const fetchCategories = async () => {
        try {
            const response = await axios.get('http://localhost:3000/api/products/categories');
            if (response.data.success) {
                setCategories(response.data.data);
            } else {
                console.error('Failed to fetch categories:', response.data.message);
            }
        } catch (error) {
            console.error('Error fetching categories:', error);
            setError('Failed to load categories');
        }
    };

    const fetchProducts = async () => {
        setLoading(true);
        setError(null);
        try {
            const params = new URLSearchParams();
            Object.keys(filters).forEach(key => {
                if (filters[key] && filters[key] !== '') {
                    params.append(key, filters[key]);
                }
            });

            console.log('Fetching products with params:', params.toString());
            const response = await axios.get(`http://localhost:3000/api/products?${params}`);
            
            if (response.data.success) {
                setProducts(response.data.data.products);
                setPagination(response.data.data.pagination);
                console.log('Fetched products:', response.data.data.products.length, 'products');
            } else {
                setError(response.data.message || 'Failed to fetch products');
            }
        } catch (error) {
            console.error('Error fetching products:', error);
            setError('Failed to connect to server. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleFilterChange = (newFilters) => {
        setFilters(prev => ({
            ...prev,
            ...newFilters,
            page: 1 // Reset to first page when filters change
        }));
    };

    const handlePageChange = (page) => {
        setFilters(prev => ({ ...prev, page }));
    };

    return (
        <div className="product-list-container">
            <div className="product-header">
                <h1>Jewelry Collection</h1>
                <p>Discover our exquisite collection of handcrafted jewelry</p>
            </div>

            <div className="product-layout">
                <div className="filters-sidebar">
                    <ProductFilters
                        filters={filters}
                        categories={categories}
                        onFilterChange={handleFilterChange}
                    />
                </div>

                <div className="products-main">
                    {error ? (
                        <div className="error-message">
                            <p>{error}</p>
                            <button onClick={fetchProducts}>Try Again</button>
                        </div>
                    ) : loading ? (
                        <div className="loading">Loading products...</div>
                    ) : (
                        <>
                            <div className="products-results">
                                <p>{pagination.totalProducts || 0} products found</p>
                            </div>
                            
                            {products.length > 0 ? (
                                <div className="products-grid">
                                    {products.map(product => (
                                        <ProductCard key={product._id} product={product} />
                                    ))}
                                </div>
                            ) : (
                                <div className="no-products">
                                    <h3>No products found</h3>
                                    <p>Try adjusting your filters to see more results.</p>
                                </div>
                            )}

                            {pagination.totalPages > 1 && (
                                <div className="pagination">
                                    <button
                                        onClick={() => handlePageChange(pagination.currentPage - 1)}
                                        disabled={!pagination.hasPrev}
                                    >
                                        Previous
                                    </button>
                                    
                                    <span>
                                        Page {pagination.currentPage} of {pagination.totalPages}
                                    </span>
                                    
                                    <button
                                        onClick={() => handlePageChange(pagination.currentPage + 1)}
                                        disabled={!pagination.hasNext}
                                    >
                                        Next
                                    </button>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ProductList;
