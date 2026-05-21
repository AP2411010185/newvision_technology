const express = require('express');
const router = express.Router();
const { Product } = require('../db');
const { authenticateToken, requireAdmin } = require('./auth');

// Get all products (Public/User)
router.get('/', async (req, res) => {
  try {
    const products = await Product.find({});
    res.json(products);
  } catch (error) {
    console.error('Fetch products error:', error);
    res.status(500).json({ message: 'Error retrieving products.' });
  }
});

// Get single product (Public/User)
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findOne({ id: req.params.id });
    if (!product) return res.status(404).json({ message: 'Camera model not found.' });
    res.json(product);
  } catch (error) {
    console.error('Fetch product error:', error);
    res.status(500).json({ message: 'Error retrieving product.' });
  }
});

// Add new product (Admin Only)
router.post('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { name, description, price, quantity, category, imageUrl, features } = req.body;
    if (!name || price === undefined || quantity === undefined) {
      return res.status(400).json({ message: 'Name, price, and quantity are required.' });
    }

    const newProduct = new Product({
      id: 'p_' + Date.now(),
      name,
      description: description || 'No description provided.',
      price: parseFloat(price),
      quantity: parseInt(quantity, 10),
      soldCount: 0,
      category: category || 'General',
      imageUrl: imageUrl || 'https://images.unsplash.com/photo-1557862921-37829c790f19?auto=format&fit=crop&w=400&q=80',
      features: Array.isArray(features) ? features : []
    });

    await newProduct.save();

    res.status(201).json(newProduct);
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ message: 'Error creating product.' });
  }
});

// Update product (Admin Only)
router.put('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { name, description, price, quantity, category, imageUrl, features } = req.body;
    const product = await Product.findOne({ id: req.params.id });

    if (!product) {
      return res.status(404).json({ message: 'Camera model not found.' });
    }

    if (name !== undefined) product.name = name;
    if (description !== undefined) product.description = description;
    if (price !== undefined) product.price = parseFloat(price);
    if (quantity !== undefined) product.quantity = parseInt(quantity, 10);
    if (category !== undefined) product.category = category;
    if (imageUrl !== undefined) product.imageUrl = imageUrl;
    if (features !== undefined) product.features = Array.isArray(features) ? features : [];

    await product.save();

    res.json(product);
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({ message: 'Error updating product.' });
  }
});

// Delete product (Admin Only)
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const result = await Product.deleteOne({ id: req.params.id });

    if (result.deletedCount === 0) {
      return res.status(404).json({ message: 'Camera model not found.' });
    }

    res.json({ message: 'Product deleted successfully.' });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ message: 'Error deleting product.' });
  }
});

module.exports = router;
