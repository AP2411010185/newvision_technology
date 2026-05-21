const express = require('express');
const cors = require('cors');
const path = require('path');
const { router: authRouter } = require('./routes/auth');
const productsRouter = require('./routes/products');
const ordersRouter = require('./routes/orders');
const adminRouter = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/auth', authRouter);
app.use('/api/products', productsRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/admin', adminRouter);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    timestamp: new Date().toISOString(),
    service: 'CC Camera E-Commerce Backend'
  });
});

// Serve built frontend assets if they exist (production fallback)
const frontendBuildPath = path.join(__dirname, '../frontend/dist');
if (require('fs').existsSync(frontendBuildPath)) {
  app.use(express.static(frontendBuildPath));
  app.use((req, res) => {
    res.sendFile(path.join(frontendBuildPath, 'index.html'));
  });
}

const { connectDB } = require('./db');

// Connect to MongoDB Database
connectDB();

// Start Server
app.listen(PORT, () => {
  console.log(`==================================================`);
  console.log(` CC CAMERA SECURITY BACKEND ACTIVE ON PORT ${PORT}`);
  console.log(` Health status: http://localhost:${PORT}/api/health`);
  console.log(`==================================================`);
});
