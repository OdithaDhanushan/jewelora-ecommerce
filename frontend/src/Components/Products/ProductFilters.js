import React from 'react';
import './Products.css';

const ProductFilters = ({ filters, categories, onFilterChange }) => {
    const handleInputChange = (field, value) => {
        onFilterChange({ [field]: value });
    };

    const clearFilters = () => {
        onFilterChange({
            category: '',
            minPrice: '',
            maxPrice: '',
            material: '',
            gemstone: '',
            sort: 'newest',
            search: ''
        });
    };

    const hasActiveFilters = Object.values(filters).some(value => 
        value && value !== 'newest' && value !== '1'
    );

    return (
        <div className="product-filters">
            <div className="filter-header">
                <h3>Filters</h3>
                {hasActiveFilters && (
                    <button onClick={clearFilters} className="clear-filters">
                        ✕ Clear All
                    </button>
                )}
            </div>

            {/* Search */}
            <div className="filter-group">
                <label>Search</label>
                <div className="search-input">
                    <span className="search-icon">🔍</span>
                    <input
                        type="text"
                        placeholder="Search jewelry..."
                        value={filters.search}
                        onChange={(e) => handleInputChange('search', e.target.value)}
                        onKeyPress={(e) => {
                            if (e.key === 'Enter') {
                                // Trigger search on Enter key
                                onFilterChange({ search: e.target.value });
                            }
                        }}
                    />
                    <button 
                        className="search-button"
                        onClick={() => onFilterChange({ search: filters.search })}
                        title="Search"
                    >
                        Search
                    </button>
                    {filters.search && (
                        <button 
                            className="clear-search-button"
                            onClick={() => handleInputChange('search', '')}
                            title="Clear Search"
                        >
                            ✕
                        </button>
                    )}
                </div>
            </div>

            {/* Sort */}
            <div className="filter-group">
                <label>Sort By</label>
                <select
                    value={filters.sort}
                    onChange={(e) => handleInputChange('sort', e.target.value)}
                >
                    <option value="newest">Newest First</option>
                    <option value="price_low">Price: Low to High</option>
                    <option value="price_high">Price: High to Low</option>
                    <option value="rating">Highest Rated</option>
                    <option value="popular">Most Popular</option>
                </select>
            </div>

            {/* Category */}
            <div className="filter-group">
                <label>Category</label>
                <select
                    value={filters.category}
                    onChange={(e) => handleInputChange('category', e.target.value)}
                >
                    <option value="">All Categories</option>
                    {categories.categories?.map(category => (
                        <option key={category} value={category}>
                            {category.charAt(0).toUpperCase() + category.slice(1)}
                        </option>
                    ))}
                </select>
            </div>

            {/* Price Range */}
            <div className="filter-group">
                <label>Price Range</label>
                <div className="price-inputs">
                    <input
                        type="number"
                        placeholder="Min"
                        value={filters.minPrice}
                        onChange={(e) => handleInputChange('minPrice', e.target.value)}
                    />
                    <span>-</span>
                    <input
                        type="number"
                        placeholder="Max"
                        value={filters.maxPrice}
                        onChange={(e) => handleInputChange('maxPrice', e.target.value)}
                    />
                </div>
            </div>

            {/* Material */}
            <div className="filter-group">
                <label>Material</label>
                <select
                    value={filters.material}
                    onChange={(e) => handleInputChange('material', e.target.value)}
                >
                    <option value="">All Materials</option>
                    {categories.materials?.map(material => (
                        <option key={material} value={material}>
                            {material}
                        </option>
                    ))}
                </select>
            </div>

            {/* Gemstone */}
            <div className="filter-group">
                <label>Gemstone</label>
                <select
                    value={filters.gemstone}
                    onChange={(e) => handleInputChange('gemstone', e.target.value)}
                >
                    <option value="">All Gemstones</option>
                    {categories.gemstones?.map(gemstone => (
                        <option key={gemstone} value={gemstone}>
                            {gemstone}
                        </option>
                    ))}
                </select>
            </div>

            {/* Apply Filters Button */}
            <div className="filter-actions">
                <button 
                    className="apply-filters-button"
                    onClick={() => onFilterChange(filters)}
                    title="Apply All Filters"
                >
                    Apply Filters
                </button>
            </div>
        </div>
    );
};

export default ProductFilters;
