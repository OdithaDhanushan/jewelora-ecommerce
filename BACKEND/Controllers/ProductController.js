const Product = require("../Models/ProductModel");
const Review = require("../Models/ReviewModel");

// Get All Products with Filtering and Sorting
const getProducts = async (req, res) => {
    try {
        const { 
            category, 
            subcategory, 
            minPrice, 
            maxPrice, 
            material, 
            gemstone, 
            sort, 
            page = 1, 
            limit = 12,
            search 
        } = req.query;

        // Build filter object
        let filter = { isActive: true };

        if (category) filter.category = category;
        if (subcategory) filter.subcategory = subcategory;
        if (search) {
            filter.$or = [
                { name: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
                { tags: { $in: [new RegExp(search, 'i')] } }
            ];
        }

        // Price range filter
        if (minPrice || maxPrice) {
            filter.price = {};
            if (minPrice) filter.price.$gte = parseFloat(minPrice);
            if (maxPrice) filter.price.$lte = parseFloat(maxPrice);
        }

        // Material filter
        if (material) {
            filter['materials.name'] = { $regex: material, $options: 'i' };
        }

        // Gemstone filter
        if (gemstone) {
            filter['gemstones.name'] = { $regex: gemstone, $options: 'i' };
        }

        // Build sort object
        let sortObj = { createdAt: -1 };
        if (sort) {
            switch (sort) {
                case 'price_low':
                    sortObj = { price: 1 };
                    break;
                case 'price_high':
                    sortObj = { price: -1 };
                    break;
                case 'rating':
                    sortObj = { 'ratings.average': -1 };
                    break;
                case 'newest':
                    sortObj = { createdAt: -1 };
                    break;
                case 'popular':
                    sortObj = { 'ratings.count': -1 };
                    break;
            }
        }

        // Calculate pagination
        const skip = (parseInt(page) - 1) * parseInt(limit);

        // Execute query
        const products = await Product.find(filter)
            .sort(sortObj)
            .skip(skip)
            .limit(parseInt(limit));

        const totalProducts = await Product.countDocuments(filter);

        res.json({
            success: true,
            data: {
                products,
                pagination: {
                    currentPage: parseInt(page),
                    totalPages: Math.ceil(totalProducts / parseInt(limit)),
                    totalProducts,
                    hasNext: skip + products.length < totalProducts,
                    hasPrev: parseInt(page) > 1
                }
            }
        });
    } catch (error) {
        console.error('Get products error:', error);
        res.status(500).json({ 
            success: false, 
            message: "Internal server error" 
        });
    }
};

// Get Single Product
const getProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({ 
                success: false, 
                message: "Product not found" 
            });
        }

        // Get reviews for this product separately if needed
        const reviews = await Review.find({ product: req.params.id })
            .populate('user', 'firstName lastName')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            data: { 
                product,
                reviews: reviews || []
            }
        });
    } catch (error) {
        console.error('Get product error:', error);
        res.status(500).json({ 
            success: false, 
            message: "Internal server error" 
        });
    }
};

// Get Featured Products
const getFeaturedProducts = async (req, res) => {
    try {
        const products = await Product.find({ 
            isActive: true, 
            isFeatured: true 
        })
        .sort({ createdAt: -1 })
        .limit(8);

        res.json({
            success: true,
            data: { products }
        });
    } catch (error) {
        console.error('Get featured products error:', error);
        res.status(500).json({ 
            success: false, 
            message: "Internal server error" 
        });
    }
};

// Get Product Categories
const getCategories = async (req, res) => {
    try {
        const categories = await Product.distinct('category');
        const subcategories = await Product.distinct('subcategory');
        const materials = await Product.distinct('materials.name');
        const gemstones = await Product.distinct('gemstones.name');

        res.json({
            success: true,
            data: {
                categories,
                subcategories,
                materials,
                gemstones
            }
        });
    } catch (error) {
        console.error('Get categories error:', error);
        res.status(500).json({ 
            success: false, 
            message: "Internal server error" 
        });
    }
};

// Calculate Customized Price
const calculatePrice = async (req, res) => {
    try {
        const { productId, material, gemstone, size, engraving } = req.body;

        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({ 
                success: false, 
                message: "Product not found" 
            });
        }

        let totalPrice = product.price;

        // Add material cost
        if (material) {
            const selectedMaterial = product.materials.find(m => m.name === material);
            if (selectedMaterial) {
                totalPrice += selectedMaterial.price;
            }
        }

        // Add gemstone cost
        if (gemstone) {
            const selectedGemstone = product.gemstones.find(g => g.name === gemstone);
            if (selectedGemstone) {
                totalPrice += selectedGemstone.price;
            }
        }

        // Add engraving cost
        if (engraving && product.customizationOptions.engraving) {
            totalPrice += product.customizationOptions.engravingPrice;
        }

        res.json({
            success: true,
            data: {
                basePrice: product.price,
                customizationPrice: totalPrice - product.price,
                totalPrice
            }
        });
    } catch (error) {
        console.error('Calculate price error:', error);
        res.status(500).json({ 
            success: false, 
            message: "Internal server error" 
        });
    }
};

// Search Products
const searchProducts = async (req, res) => {
    try {
        const { q, category } = req.query;

        if (!q) {
            return res.status(400).json({ 
                success: false, 
                message: "Search query is required" 
            });
        }

        let filter = {
            isActive: true,
            $or: [
                { name: { $regex: q, $options: 'i' } },
                { description: { $regex: q, $options: 'i' } },
                { tags: { $in: [new RegExp(q, 'i')] } }
            ]
        };

        if (category) {
            filter.category = category;
        }

        const products = await Product.find(filter)
            .sort({ 'ratings.average': -1 })
            .limit(20);

        res.json({
            success: true,
            data: { products }
        });
    } catch (error) {
        console.error('Search products error:', error);
        res.status(500).json({ 
            success: false, 
            message: "Internal server error" 
        });
    }
};

module.exports = {
    getProducts,
    getProduct,
    getFeaturedProducts,
    getCategories,
    calculatePrice,
    searchProducts
};
