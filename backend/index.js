// backend/index.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { initPool } = require('./db');

const productsRouter = require('./routes/products');
const cartRouter = require('./routes/cart');
const checkoutRouter = require('./routes/checkout');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4000;

async function start() {
  try {
    await initPool({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      port: process.env.DB_PORT
    });
    console.log('Connected to MySQL');

    app.use('/api/products', productsRouter);
    app.use('/api/cart', cartRouter);
    app.use('/api/checkout', checkoutRouter);

    app.get('/health', (req,res)=> res.json({ok:true}));

    app.listen(PORT, ()=> console.log(`Backend running on http://localhost:${PORT}`));
  } catch (err) {
    console.error('Failed to start', err);
    process.exit(1);
  }
}

start();
