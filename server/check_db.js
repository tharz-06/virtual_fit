require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');

async function check() {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/freakytribes');
    const p = await Product.findOne();
    console.log('Sample Product:', JSON.stringify(p, null, 2));
    process.exit(0);
}
check();
