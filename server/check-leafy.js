require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');

async function checkLeafyProducts() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    const count = await Product.countDocuments({ category: 'leafy' });
    console.log('Leafy products count:', count);

    const products = await Product.find({ category: 'leafy' }).limit(3);
    console.log('Sample products:');
    products.forEach(p => console.log('-', p.name, '(', p.category, ')'));

    await mongoose.disconnect();
  } catch (err) {
    console.error('Error:', err);
  }
}

checkLeafyProducts();
