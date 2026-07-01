const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.join(__dirname, '.env') });

// Prevent unhandled promise rejections (e.g. from Gradio AI calls) from crashing the server
process.on('unhandledRejection', (reason, promise) => {
    const msg = `[UnhandledRejection] ${new Date().toISOString()}: ${reason?.stack || reason}\n`;
    console.error(msg);
    fs.appendFileSync(path.join(__dirname, 'backend.log'), msg);
});

process.on('uncaughtException', (err) => {
    const msg = `[UncaughtException] ${new Date().toISOString()}: ${err?.stack || err}\n`;
    console.error(msg);
    fs.appendFileSync(path.join(__dirname, 'backend.log'), msg);
});


const connectDB = require('./config/db');

const app = express();

// Connect Database
connectDB();

// Middleware
app.use((req, res, next) => {
    fs.appendFileSync('backend.log', `${new Date().toISOString()} ${req.method} ${req.url}\n`);
    next();
});
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000', credentials: true }));
app.use((req, res, next) => {
    console.log(`Backend Request: ${req.method} ${req.url}`);
    next();
});
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true }));

// Static files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/tryon', require('./routes/tryon'));
app.use('/api/cart', require('./routes/cart'));
app.use('/api/wishlist', require('./routes/wishlist'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/reviews', require('./routes/reviews'));
app.use('/api/admin', require('./routes/admin'));

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'OK', timestamp: new Date() }));

const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => console.log(`Freaky Tribes Server running on port ${PORT}`));
// Increase header and socket timeouts for long-running AI queues
server.keepAliveTimeout = 600000; // 10 minutes
server.headersTimeout = 605000;
