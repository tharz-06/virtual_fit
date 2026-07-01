require('dotenv').config();
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const Product = require('./models/Product');

// Load URLs
const broadUrls = JSON.parse(fs.readFileSync(path.join(__dirname, 'image_urls.json'), 'utf8'));
const fashionUrls = JSON.parse(fs.readFileSync(path.join(__dirname, 'fashion_urls.json'), 'utf8'));

const getPreciseImage = (gender, sub, index) => {
    let pool = [];
    
    // Exact matching logic for subcategories
    if (gender === 'kids') {
        if (sub.includes('hoodie')) pool = fashionUrls['kids hoodie'] || [];
        else if (sub.includes('shirt')) pool = fashionUrls['kids t-shirt'] || [];
        else pool = fashionUrls['kids clothing'] || [];
    } else {
        // Men & Women specific matching
        if (sub.includes('shirt')) pool = fashionUrls['men shirt'] || [];
        if (sub.includes('t-shirt')) pool = fashionUrls['men t-shirt'] || [];
        if (sub.includes('jacket')) pool = fashionUrls['men jacket'] || [];
        if (sub.includes('suit')) pool = fashionUrls['men suit'] || [];
        if (sub.includes('jeans')) pool = fashionUrls['men jeans'] || [];
        if (sub.includes('saree')) pool = fashionUrls['women saree'] || [];
        if (sub.includes('kurti')) pool = fashionUrls['women kurti'] || [];
        if (sub.includes('lehenga')) pool = fashionUrls['women lehenga'] || [];
        if (sub.includes('top')) pool = fashionUrls['women tops'] || [];
        if (sub.includes('dress')) pool = fashionUrls['women dress'] || [];
    }

    // Comprehensive Fallback
    if (pool.length === 0) {
        const key = gender === 'men' ? 'men fashion' : (gender === 'women' ? 'women fashion' : 'kids clothing');
        pool = broadUrls[key] || [];
    }
    
    const baseImg = pool[index % pool.length] || broadUrls['men fashion'][0];
    return `${baseImg}?auto=format&fit=crop&w=800&q=80`;
};

const premiumBrands = ['FREAKY TRIBES', 'URBAN LEGEND', 'ETHNIC ROOTS', 'SOUL STYLE', 'NORDIC WEAR', 'SILK ROAD'];

// Refined set of subcategories that match our pools
const curatedSubs = {
    men: ['shirts', 't-shirts', 'jeans', 'jackets', 'suits'],
    women: ['dresses', 'sarees', 'kurtis', 'tops', 'lehengas'],
    kids: ['t-shirts', 'hoodies']
};

const generateCuratedProducts = () => {
    const products = [];
    ['men', 'women', 'kids'].forEach(gender => {
        const subs = curatedSubs[gender];
        subs.forEach((sub, subIdx) => {
            // 4 unique products per subcategory
            for (let i = 0; i < 4; i++) {
                const brand = premiumBrands[(subIdx + i) % premiumBrands.length];
                const imgUrl = getPreciseImage(gender, sub, (subIdx * 4 + i));
                
                // Construct a name that EXACTLY describes the subcategory
                const subName = sub.charAt(0).toUpperCase() + sub.slice(1).replace('-s', 'S');
                const productName = `${brand} Premium ${subName.endsWith('s') ? subName.slice(0, -1) : subName} ${gender === 'kids' ? 'for Kids' : ''}`;

                products.push({
                    name: productName,
                    description: `This exquisite ${subName} from ${brand} represents the pinnacle of modern ${gender} fashion.`,
                    price: Math.floor(Math.random() * 3000) + 1499,
                    originalPrice: Math.floor((Math.random() * 3000 + 1499) * 1.6),
                    category: gender,
                    subcategory: sub,
                    sizes: gender === 'kids' ? ['2-3Y', '4-5Y', '6-7Y'] : ['S', 'M', 'L', 'XL'],
                    colors: ['Onyx Black', 'Ivory White', 'Midnight Blue', 'Emerald Green'][i % 4],
                    brand: brand,
                    stock: 20,
                    images: [imgUrl, imgUrl.replace('w=800', 'w=801')],
                    tryOnImage: imgUrl,
                    featured: i === 0,
                    rating: (4.4 + (Math.random() * 0.5)).toFixed(1),
                    numReviews: Math.floor(Math.random() * 40) + 20
                });
            }
        });
    });
    return products;
};

const seedDB = async () => {
    try {
        console.log('🎯 Starting PRECISE database seed (Exact Name-Image Match)...');
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/freakytribes');
        
        await Product.deleteMany({});
        const products = generateCuratedProducts();
        await Product.insertMany(products);
        
        console.log(`✅ Success! Seed completed with ${products.length} perfectly matched products.`);
        process.exit(0);
    } catch (e) {
        console.error('❌ Seeding failed:', e);
        process.exit(1);
    }
};

seedDB();
