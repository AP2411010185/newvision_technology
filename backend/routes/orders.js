const express = require('express');
const router = express.Router();
const { Product, Order } = require('../db');
const { authenticateToken } = require('./auth');

// Create a new order (Checkout / Billing system)
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { items } = req.body; // Array of { productId, quantity }
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Cart items are required to checkout.' });
    }

    const orderItems = [];
    let totalAmount = 0;

    // Validate stock and prepare order items
    for (const cartItem of items) {
      const product = await Product.findOne({ id: cartItem.productId });
      if (!product) {
        return res.status(400).json({ message: `Camera model with ID ${cartItem.productId} does not exist.` });
      }

      if (product.quantity < cartItem.quantity) {
        return res.status(400).json({ message: `Insufficient stock for ${product.name}. Available: ${product.quantity}, Requested: ${cartItem.quantity}` });
      }

      // Add to running totals
      const itemSubtotal = product.price * cartItem.quantity;
      totalAmount += itemSubtotal;

      orderItems.push({
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity: cartItem.quantity,
        subtotal: parseFloat(itemSubtotal.toFixed(2))
      });

      // Deduct quantity and add to soldCount
      product.quantity -= cartItem.quantity;
      product.soldCount = (product.soldCount || 0) + cartItem.quantity;
      
      await product.save();
    }

    // Generate high-tech invoice number
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const invoiceNumber = `INV-2026-${randomSuffix}`;

    const newOrder = new Order({
      id: 'o_' + Date.now(),
      userId: req.user.id,
      userEmail: req.user.email,
      items: orderItems,
      totalAmount: parseFloat(totalAmount.toFixed(2)),
      orderDate: new Date().toISOString(),
      invoiceNumber,
      status: 'completed' // simulated instant fulfillment
    });

    await newOrder.save();

    res.status(201).json(newOrder);
  } catch (error) {
    console.error('Checkout error:', error);
    res.status(500).json({ message: 'Server error during billing/checkout.' });
  }
});

// Get user orders (Order History)
router.get('/', authenticateToken, async (req, res) => {
  try {
    // Admins can see all orders, normal users see their own
    let userOrders;
    if (req.user.role === 'admin') {
      userOrders = await Order.find({}).sort({ orderDate: -1 });
    } else {
      userOrders = await Order.find({ userId: req.user.id }).sort({ orderDate: -1 });
    }
    
    res.json(userOrders);
  } catch (error) {
    console.error('Fetch orders error:', error);
    res.status(500).json({ message: 'Error retrieving order history.' });
  }
});

module.exports = router;
