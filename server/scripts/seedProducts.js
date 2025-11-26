/* eslint-disable no-console */
const path = require('path');
const mongoose = require('mongoose');
const Product = require('../models/Product');

// Load environment variables from the server/.env file if present
const envPath = path.resolve(__dirname, '..', '.env');
require('dotenv').config({ path: envPath });

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/vurksha';

const sampleProducts = [
  {
    name: 'Fresh Farm Cow Milk',
    description: 'Creamy cow milk sourced from local farms, pasteurised and delivered fresh every morning.',
    category: 'dairy',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1580915411954-282cb1c72cdd?auto=format&fit=crop&w=600&q=80'
      }
    ],
    basePrice: 60,
    stock: 200,
    unit: 'liter',
    unitType: 'liter',
    unitOptions: ['500ml', '1L'],
    unitDisplay: '₹/L',
    variants: [
      { weight: '500ml', price: 35, stock: 120, sku: 'MILK-500ML' },
      { weight: '1L', price: 60, stock: 80, sku: 'MILK-1L' }
    ],
    tags: ['milk', 'dairy', 'fresh'],
    isOrganic: true,
    waterRequirement: 'medium'
  },
  {
    name: 'Organic Spinach Bunch',
    description: 'Tender, pesticide-free spinach harvested at dawn to preserve nutrients and flavour.',
    category: 'vegetables',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1506806732259-39c2d0268443?auto=format&fit=crop&w=600&q=80'
      }
    ],
    basePrice: 25,
    stock: 150,
    unit: 'bunch',
    unitType: 'bunch',
    unitOptions: ['1 bunch'],
    unitDisplay: '₹/bunch',
    variants: [
      { weight: '1 bunch', price: 25, stock: 150, sku: 'VEG-SPINACH-BUNCH' }
    ],
    tags: ['spinach', 'leafy', 'organic'],
    cropType: 'leafy_green',
    season: 'winter'
  },
  {
    name: 'Sweet Alphonso Mango',
    description: 'Premium Alphonso mangoes with rich aroma and sweetness, perfect for desserts and juices.',
    category: 'fruits',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1580915411749-3b2620b69b17?auto=format&fit=crop&w=600&q=80'
      }
    ],
    basePrice: 120,
    stock: 90,
    unit: 'kg',
    unitType: 'kg',
    unitOptions: ['1kg'],
    unitDisplay: '₹/kg',
    variants: [
      { weight: '1kg', price: 120, stock: 90, sku: 'FRUIT-MANGO-ALPHONSO' }
    ],
    tags: ['mango', 'alphonso', 'seasonal'],
    season: 'summer',
    regions: ['Ratnagiri', 'Devgad']
  }
];

async function seedProducts() {
  try {
    console.log('🔄 Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('✅ Connected to MongoDB');

    for (const product of sampleProducts) {
      const result = await Product.findOneAndUpdate(
        { name: product.name },
        { $set: product },
        { new: true, upsert: true, setDefaultsOnInsert: true }
      );
      const action = result.createdAt.getTime() === result.updatedAt.getTime() ? 'created' : 'updated';
      console.log(`➡️  ${product.name} ${action}`);
    }

    console.log('🎉 Product seeding completed successfully');
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
  }
}

seedProducts();
