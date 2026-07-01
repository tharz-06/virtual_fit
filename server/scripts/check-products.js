const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const Product = require('./models/Product');

async function check() {
  await mongoose.connect(process.env.MONGO_URI);
  const ps = await Product.find({}, { _id: 1, name: 1 }).limit(1);
  console.log(JSON.stringify(ps, null, 2));
  process.exit(0);
}

check();
