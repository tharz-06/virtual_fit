const express = require('express');
const Product = require('../models/Product');
const router = express.Router();

// GET /api/products - list with filters
router.get('/', async (req, res) => {
    console.log('Query:', req.query);
    try {
        const { category, subcategory, size, color, brand, minPrice, maxPrice, featured, search, sort, page = 1, limit = 12 } = req.query;
        const filter = {};

        if (category) filter.category = category.toLowerCase();
        if (subcategory) filter.subcategory = subcategory.toLowerCase();
        if (size) filter.sizes = { $in: Array.isArray(size) ? size : [size] };
        if (color) filter.colors = { $in: Array.isArray(color) ? color : [color] };
        if (brand) filter.brand = { $regex: brand, $options: 'i' };
        if (minPrice || maxPrice) {
            filter.price = {};
            if (minPrice) filter.price.$gte = Number(minPrice);
            if (maxPrice) filter.price.$lte = Number(maxPrice);
        }
        if (featured === 'true') filter.featured = true;
        if (search) filter.name = { $regex: search, $options: 'i' };

        let sortOption = { createdAt: -1 };
        if (sort === 'price_asc') sortOption = { price: 1 };
        else if (sort === 'price_desc') sortOption = { price: -1 };
        else if (sort === 'rating') sortOption = { rating: -1 };
        else if (sort === 'newest') sortOption = { createdAt: -1 };

        const skip = (Number(page) - 1) * Number(limit);
        const total = await Product.countDocuments(filter);
        const products = await Product.find(filter).sort(sortOption).skip(skip).limit(Number(limit));

        res.json({ products, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// GET /api/products/:id
router.get('/:id', async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) return res.status(404).json({ message: 'Product not found' });
        res.json(product);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

module.exports = router;
