const express = require('express');
const Wishlist = require('../models/Wishlist');
const auth = require('../middleware/auth');
const router = express.Router();

// GET /api/wishlist
router.get('/', auth, async (req, res) => {
    try {
        let wishlist = await Wishlist.findOne({ user: req.user._id }).populate('products');
        if (!wishlist) wishlist = { products: [] };
        res.json(wishlist);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// POST /api/wishlist - toggle product
router.post('/', auth, async (req, res) => {
    try {
        const { productId } = req.body;
        let wishlist = await Wishlist.findOne({ user: req.user._id });

        if (!wishlist) {
            wishlist = new Wishlist({ user: req.user._id, products: [productId] });
        } else {
            const index = wishlist.products.indexOf(productId);
            if (index > -1) {
                wishlist.products.splice(index, 1);
            } else {
                wishlist.products.push(productId);
            }
        }

        await wishlist.save();
        wishlist = await Wishlist.findOne({ user: req.user._id }).populate('products');
        res.json(wishlist);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// DELETE /api/wishlist/:productId
router.delete('/:productId', auth, async (req, res) => {
    try {
        const wishlist = await Wishlist.findOne({ user: req.user._id });
        if (!wishlist) return res.status(404).json({ message: 'Wishlist not found' });

        wishlist.products.pull(req.params.productId);
        await wishlist.save();
        const updated = await Wishlist.findOne({ user: req.user._id }).populate('products');
        res.json(updated);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
