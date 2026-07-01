const express = require('express');
const Product = require('../models/Product');
const Order = require('../models/Order');
const User = require('../models/User');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const multer = require('multer');
const path = require('path');
const router = express.Router();

// Multer config for image uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, path.join(__dirname, '../../client/public/images/products')),
    filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

// GET /api/admin/stats
router.get('/stats', auth, admin, async (req, res) => {
    try {
        const totalProducts = await Product.countDocuments();
        const totalOrders = await Order.countDocuments();
        const totalUsers = await User.countDocuments();
        const revenue = await Order.aggregate([
            { $match: { paymentStatus: 'paid' } },
            { $group: { _id: null, total: { $sum: '$totalAmount' } } }
        ]);
        res.json({
            totalProducts,
            totalOrders,
            totalUsers,
            revenue: revenue[0]?.total || 0
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// POST /api/admin/products
router.post('/products', auth, admin, upload.array('images', 5), async (req, res) => {
    try {
        const { name, description, price, originalPrice, category, subcategory, sizes, colors, brand, stock, featured } = req.body;
        const images = req.files ? req.files.map(f => `/images/products/${f.filename}`) : [];

        const product = new Product({
            name, description, price, originalPrice, category, subcategory,
            sizes: sizes ? JSON.parse(sizes) : [],
            colors: colors ? JSON.parse(colors) : [],
            brand, images, stock, featured: featured === 'true'
        });
        await product.save();
        res.status(201).json(product);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// PUT /api/admin/products/:id
router.put('/products/:id', auth, admin, upload.array('images', 5), async (req, res) => {
    try {
        const updates = { ...req.body };
        if (updates.sizes) updates.sizes = JSON.parse(updates.sizes);
        if (updates.colors) updates.colors = JSON.parse(updates.colors);
        if (updates.featured) updates.featured = updates.featured === 'true';
        if (req.files && req.files.length > 0) {
            updates.images = req.files.map(f => `/images/products/${f.filename}`);
        }

        const product = await Product.findByIdAndUpdate(req.params.id, updates, { new: true });
        if (!product) return res.status(404).json({ message: 'Product not found' });
        res.json(product);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// DELETE /api/admin/products/:id
router.delete('/products/:id', auth, admin, async (req, res) => {
    try {
        const product = await Product.findByIdAndDelete(req.params.id);
        if (!product) return res.status(404).json({ message: 'Product not found' });
        res.json({ message: 'Product deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// GET /api/admin/orders
router.get('/orders', auth, admin, async (req, res) => {
    try {
        const orders = await Order.find().sort({ createdAt: -1 }).populate('user', 'name email');
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// PUT /api/admin/orders/:id
router.put('/orders/:id', auth, admin, async (req, res) => {
    try {
        const { orderStatus, paymentStatus } = req.body;
        const order = await Order.findByIdAndUpdate(req.params.id, { orderStatus, paymentStatus }, { new: true });
        if (!order) return res.status(404).json({ message: 'Order not found' });
        res.json(order);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
