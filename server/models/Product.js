const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    originalPrice: { type: Number, min: 0 },
    category: { type: String, required: true, enum: ['men', 'women', 'kids'], lowercase: true },
    subcategory: {
        type: String,
        required: true,
        enum: ['shirts', 't-shirts', 'jeans', 'trousers', 'sarees', 'kurtis', 'dresses',
            'jackets', 'hoodies', 'shorts', 'skirts', 'lehengas', 'suits', 'ethnic',
            'casual', 'formal', 'party', 'streetwear', 'activewear', 'tops'],
        lowercase: true
    },
    sizes: [{ type: String, enum: ['XS', 'S', 'M', 'L', 'XL', 'XXL', '2-3Y', '4-5Y', '6-7Y', '8-9Y', '10-12Y', 'Free Size'] }],
    colors: [{ type: String }],
    brand: { type: String, default: 'Freaky Tribes' },
    images: [{ type: String }],
    tryOnImage: { type: String, default: '' },
    stock: { type: Number, default: 0, min: 0 },
    featured: { type: Boolean, default: false },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    numReviews: { type: Number, default: 0 }
}, { timestamps: true });

productSchema.index({ category: 1, subcategory: 1 });
productSchema.index({ price: 1 });
productSchema.index({ brand: 1 });

module.exports = mongoose.model('Product', productSchema);
