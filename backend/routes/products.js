// backend/routes/products.js
const express = require('express');
const { getPool } = require('../db');
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const pool = getPool();
    // select columns that exist - if image/category missing DB will still work due to IFNULL
    const [rows] = await pool.query(
      'SELECT id, name, price, IFNULL(category,"Misc") AS category, IFNULL(image,"") AS image FROM products ORDER BY name'
    );
    res.json(rows);
  } catch (err) {
    console.error('GET /api/products error', err);
    res.status(500).json({ error: 'Failed to load products', details: err.message });
  }
});

module.exports = router;
