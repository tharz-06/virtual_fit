const express = require('express');
const Review = require('../models/Review');
const Product = require('../models/Product');
const auth = require('../middleware/auth');
const router = express.Router();

// GET /api/reviews/:productId
router.get('/:productId', async (req, res) => {
    try {
        const reviews = await Review.find({ product: req.params.productId })
            .populate('user', 'name avatar')
            .sort({ createdAt: -1 });
        res.json(reviews);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// POST /api/reviews
router.post('/', auth, async (req, res) => {
    try {
        const { productId, rating, comment } = req.body;

        const existing = await Review.findOne({ user: req.user._id, product: productId });
        if (existing) return res.status(400).json({ message: 'Already reviewed this product' });

        const review = new Review({ user: req.user._id, product: productId, rating, comment });
        await review.save();

        // Update product rating
        const reviews = await Review.find({ product: productId });
        const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
        await Product.findByIdAndUpdate(productId, { rating: avgRating.toFixed(1), numReviews: reviews.length });

        const populated = await Review.findById(review._id).populate('user', 'name avatar');
        res.status(201).json(populated);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

module.exports = router;
