const express = require('express');
const router = express.Router();
const { User, Product, Order } = require('../db');
const { authenticateToken, requireAdmin } = require('./auth');

// Get Dashboard Analytics (Admin Only)
router.get('/dashboard', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const orders = await Order.find({});
    const products = await Product.find({});
    const users = await User.find({ role: { $ne: 'admin' } });

    // 1. Total Revenue
    const totalRevenue = orders.reduce((sum, order) => sum + order.totalAmount, 0);

    // 2. How many products are sold (Total & Breakdown)
    let totalProductsSold = 0;
    const soldBreakdown = {};

    orders.forEach(order => {
      order.items.forEach(item => {
        totalProductsSold += item.quantity;
        if (!soldBreakdown[item.productId]) {
          soldBreakdown[item.productId] = 0;
        }
        soldBreakdown[item.productId] += item.quantity;
      });
    });

    // Alternatively verify products sold count matches DB product properties
    const inventoryStats = products.map(p => ({
      id: p.id,
      name: p.name,
      category: p.category,
      price: p.price,
      stockRemaining: p.quantity,
      unitsSold: p.soldCount || 0
    }));

    // 3. User Login Info / Profiles (Registered customers)
    const userProfiles = [];
    for (const user of users) {
      // Find total spend and number of orders for each user
      const userOrders = await Order.find({ userId: user.id });
      const spend = userOrders.reduce((sum, o) => sum + o.totalAmount, 0);
      userProfiles.push({
        id: user.id,
        username: user.username,
        email: user.email,
        createdAt: user.createdAt,
        orderCount: userOrders.length,
        totalSpend: parseFloat(spend.toFixed(2))
      });
    }

    // 4. Low stock alerts (products with less than 10 stock)
    const lowStockAlerts = products
      .filter(p => p.quantity < 10)
      .map(p => ({
        id: p.id,
        name: p.name,
        quantity: p.quantity
      }));

    res.json({
      summary: {
        totalRevenue: parseFloat(totalRevenue.toFixed(2)),
        totalProductsSold,
        totalRegisteredUsers: userProfiles.length,
        lowStockCount: lowStockAlerts.length
      },
      inventory: inventoryStats,
      users: userProfiles,
      lowStock: lowStockAlerts,
      recentOrders: orders.slice(-5).reverse() // Last 5 orders
    });
  } catch (error) {
    console.error('Fetch admin dashboard error:', error);
    res.status(500).json({ message: 'Error retrieving dashboard analytics.' });
  }
});

module.exports = router;
