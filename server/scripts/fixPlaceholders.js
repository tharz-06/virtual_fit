const mongoose = require('mongoose');
require('dotenv').config();

const Product = require('./models/Product');

const updates = [
  { filter: { name: 'Kids Ethnic Kurta Set' }, image: '/uploads/kids_kurta.png' },
  { filter: { name: 'Kids Denim Dungarees' }, image: '/uploads/denim_dungarees_kids.png' },
  { filter: { name: 'Kids Formal Suit Set' }, image: '/uploads/ethnic_suit_kids.png' },
  { filter: { name: 'Bridal Lehenga - Dream Collection' }, image: '/uploads/lehenga_bridal.png' },
  { filter: { name: 'Silk Saree - Royal Elegance' }, image: '/uploads/silk_saree.png' },
  { filter: { name: 'Ethnic Nehru Jacket' }, image: '/uploads/nehru_jacket.png' },
  { filter: { name: 'Designer Anarkali Kurti' }, image: '/uploads/anarkali_kurti.png' },
];

mongoose.connect(process.env.MONGO_URI).then(async () => {
    for (const u of updates) {
        await Product.updateOne(u.filter, {
            $set: {
                images: [u.image],
                tryOnImage: u.image
            }
        });
        console.log('Updated ' + u.filter.name);
    }
    console.log('Done.');
    process.exit(0);
});
