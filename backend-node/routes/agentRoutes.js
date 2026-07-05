const express = require('express');
const axios = require('axios');
const Product = require('../models/Product');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';

// POST /api/agent/ask
// Body: { question: "which products are low stock and high carbon?" }
// Node stays the single entry point for the frontend; it forwards the
// question plus the current product catalog to the Python/LangGraph
// microservice and relays the structured answer back.
router.post('/ask', requireAuth, async (req, res) => {
  try {
    const { question } = req.body;
    if (!question) {
      return res.status(400).json({ message: 'question is required' });
    }

    const products = await Product.find().lean();

    const { data } = await axios.post(`${AI_SERVICE_URL}/ask`, {
      question,
      products,
      store_name: req.user.storeName
    });

    res.json(data);
  } catch (err) {
    console.error('[agent] error contacting AI service:', err.message);
    res.status(502).json({ message: 'AI service unavailable', error: err.message });
  }
});

// POST /api/agent/esg-score/:productId
// Asks the AI service to compute (or refresh) the ESG score for one product
// and caches the result back onto the product document.
router.post('/esg-score/:productId', requireAuth, async (req, res) => {
  try {
    const product = await Product.findById(req.params.productId);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    const { data } = await axios.post(`${AI_SERVICE_URL}/esg-score`, { product });

    product.esgScore = data.score;
    product.esgLabel = data.label;
    await product.save();

    res.json(product);
  } catch (err) {
    console.error('[agent] error scoring product:', err.message);
    res.status(502).json({ message: 'AI service unavailable', error: err.message });
  }
});

// POST /api/agent/esg-score/refresh-all
// Bulk refresh - useful right after seeding the catalog.
router.post('/esg-score/refresh-all', requireAuth, async (req, res) => {
  try {
    const products = await Product.find();
    const updated = [];

    for (const product of products) {
      const { data } = await axios.post(`${AI_SERVICE_URL}/esg-score`, { product });
      product.esgScore = data.score;
      product.esgLabel = data.label;
      await product.save();
      updated.push(product);
    }

    res.json({ updatedCount: updated.length, products: updated });
  } catch (err) {
    console.error('[agent] error refreshing ESG scores:', err.message);
    res.status(502).json({ message: 'AI service unavailable', error: err.message });
  }
});

module.exports = router;
