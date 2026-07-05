const express = require('express');
const Product = require('../models/Product');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

// GET /api/products - list all products (any authenticated user)
router.get('/', requireAuth, async (req, res) => {
  const products = await Product.find().sort({ createdAt: -1 });
  res.json(products);
});

// GET /api/products/:id
router.get('/:id', requireAuth, async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json(product);
});

// POST /api/products - only store owners can add products
router.post('/', requireAuth, requireRole('owner'), async (req, res) => {
  const product = await Product.create({ ...req.body, storeOwner: req.user.id });
  res.status(201).json(product);
});

// PUT /api/products/:id - only store owners can edit
router.put('/:id', requireAuth, requireRole('owner'), async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json(product);
});

// DELETE /api/products/:id - only store owners can delete
router.delete('/:id', requireAuth, requireRole('owner'), async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json({ message: 'Product deleted' });
});

// GET /api/products/alerts/low-stock - quick low-stock check, used by the agent too
router.get('/alerts/low-stock', requireAuth, async (req, res) => {
  const products = await Product.find({ $expr: { $lte: ['$stock', '$lowStockThreshold'] } });
  res.json(products);
});

module.exports = router;
