require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');
const User = require('../models/User');
const Product = require('../models/Product');

const sampleProducts = [
  {
    name: 'Organic Cotton Tote Bag',
    category: 'Bags',
    price: 349,
    stock: 40,
    materials: ['organic cotton'],
    packagingType: 'minimal',
    carbonEstimateKg: 0.8,
    isLocallySourced: true,
    isRecyclable: true,
    warrantyMonths: 0,
    model3dUrl: 'https://modelviewer.dev/shared-assets/models/reflective-sphere.glb'
  },
  {
    name: 'Stainless Steel Water Bottle',
    category: 'Kitchenware',
    price: 599,
    stock: 3,
    materials: ['stainless steel'],
    packagingType: 'minimal',
    carbonEstimateKg: 2.1,
    isLocallySourced: false,
    isRecyclable: true,
    warrantyMonths: 12,
    model3dUrl: 'https://modelviewer.dev/shared-assets/models/reflective-sphere.glb'
  },
  {
    name: 'Imported Plastic Toy Set',
    category: 'Toys',
    price: 799,
    stock: 25,
    materials: ['virgin plastic'],
    packagingType: 'excess',
    carbonEstimateKg: 6.4,
    isLocallySourced: false,
    isRecyclable: false,
    warrantyMonths: 0,
    model3dUrl: ''
  },
  {
    name: 'Bluetooth Wireless Earbuds',
    category: 'Electronics',
    price: 1999,
    stock: 12,
    materials: ['plastic', 'lithium battery'],
    packagingType: 'standard',
    carbonEstimateKg: 8.9,
    isLocallySourced: false,
    isRecyclable: false,
    warrantyMonths: 6,
    model3dUrl: 'https://modelviewer.dev/shared-assets/models/Astronaut.glb'
  },
  {
    name: 'Handmade Clay Diya Set',
    category: 'Home Decor',
    price: 249,
    stock: 60,
    materials: ['terracotta clay'],
    packagingType: 'minimal',
    carbonEstimateKg: 0.4,
    isLocallySourced: true,
    isRecyclable: true,
    warrantyMonths: 0,
    model3dUrl: ''
  },
  {
    name: 'Leather Office Bag',
    category: 'Bags',
    price: 2499,
    stock: 4,
    materials: ['genuine leather'],
    packagingType: 'standard',
    carbonEstimateKg: 5.2,
    isLocallySourced: false,
    isRecyclable: false,
    warrantyMonths: 12,
    model3dUrl: ''
  },
  {
    name: 'Recycled Paper Notebook Pack',
    category: 'Stationery',
    price: 199,
    stock: 80,
    materials: ['recycled paper'],
    packagingType: 'minimal',
    carbonEstimateKg: 0.3,
    isLocallySourced: true,
    isRecyclable: true,
    warrantyMonths: 0,
    model3dUrl: ''
  },
  {
    name: 'LED Desk Lamp',
    category: 'Electronics',
    price: 899,
    stock: 2,
    materials: ['aluminium', 'plastic'],
    packagingType: 'standard',
    carbonEstimateKg: 4.5,
    isLocallySourced: false,
    isRecyclable: true,
    warrantyMonths: 12,
    model3dUrl: 'https://modelviewer.dev/shared-assets/models/Astronaut.glb'
  },
  {
    name: 'Cotton Bedsheet Set',
    category: 'Home Textiles',
    price: 1299,
    stock: 18,
    materials: ['cotton'],
    packagingType: 'standard',
    carbonEstimateKg: 3.0,
    isLocallySourced: true,
    isRecyclable: true,
    warrantyMonths: 0,
    model3dUrl: ''
  },
  {
    name: 'Disposable Plastic Cutlery Pack',
    category: 'Kitchenware',
    price: 99,
    stock: 150,
    materials: ['single-use plastic'],
    packagingType: 'excess',
    carbonEstimateKg: 1.8,
    isLocallySourced: false,
    isRecyclable: false,
    warrantyMonths: 0,
    model3dUrl: ''
  },
  {
    name: 'Bamboo Toothbrush Pack',
    category: 'Personal Care',
    price: 149,
    stock: 55,
    materials: ['bamboo'],
    packagingType: 'minimal',
    carbonEstimateKg: 0.2,
    isLocallySourced: true,
    isRecyclable: true,
    warrantyMonths: 0,
    model3dUrl: ''
  },
  {
    name: 'Smartphone Stand',
    category: 'Electronics',
    price: 349,
    stock: 5,
    materials: ['ABS plastic'],
    packagingType: 'standard',
    carbonEstimateKg: 1.2,
    isLocallySourced: false,
    isRecyclable: true,
    warrantyMonths: 3,
    model3dUrl: ''
  }
];

async function seed() {
  await connectDB();

  await User.deleteMany({});
  await Product.deleteMany({});

  const passwordHash = await bcrypt.hash('password123', 10);
  const owner = await User.create({
    name: 'Demo Owner',
    email: 'owner@shelfvue.test',
    passwordHash,
    role: 'owner',
    storeName: 'ShelfVue Demo Store'
  });

  const productsWithOwner = sampleProducts.map((p) => ({ ...p, storeOwner: owner._id }));
  await Product.insertMany(productsWithOwner);

  console.log('[seed] Created demo owner: owner@shelfvue.test / password123');
  console.log(`[seed] Inserted ${productsWithOwner.length} products`);
  console.log('[seed] Next: log in, then call POST /api/agent/esg-score/refresh-all to score every product');

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('[seed] failed:', err);
  process.exit(1);
});
