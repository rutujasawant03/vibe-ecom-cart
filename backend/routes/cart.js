// backend/routes/cart.js
const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { getPool } = require('../db');
const router = express.Router();

// get cart
router.get('/', async (req, res) => {
  try {
    const pool = getPool();
    const [items] = await pool.query('SELECT * FROM cart');
    const total = items.reduce((s, it) => s + Number(it.price) * Number(it.qty), 0);
    res.json({ items, total });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to read cart', details: err.message });
  }
});

// add to cart
router.post('/', async (req, res) => {
  try {
    const { productId, qty } = req.body;
    if (!productId || !qty || qty < 1) return res.status(400).json({ error: 'Invalid payload' });

    const pool = getPool();
    const [[product]] = await pool.query('SELECT id, name, price FROM products WHERE id = ?', [productId]);
    if (!product) return res.status(404).json({ error: 'Product not found' });

    const [[existing]] = await pool.query('SELECT * FROM cart WHERE productId = ?', [productId]);
    if (existing) {
      await pool.query('UPDATE cart SET qty = qty + ? WHERE productId = ?', [qty, productId]);
      const [[updated]] = await pool.query('SELECT * FROM cart WHERE productId = ?', [productId]);
      return res.json(updated);
    }

    const id = uuidv4();
    await pool.query('INSERT INTO cart (id, productId, qty, name, price) VALUES (?, ?, ?, ?, ?)',
      [id, product.id, qty, product.name, product.price]);
    const [[row]] = await pool.query('SELECT * FROM cart WHERE id = ?', [id]);
    res.status(201).json(row);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to add to cart', details: err.message });
  }
});

// update qty
router.put('/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const { qty } = req.body;
    if (!qty || qty < 1) return res.status(400).json({ error: 'Invalid qty' });

    const pool = getPool();
    const [result] = await pool.query('UPDATE cart SET qty = ? WHERE id = ?', [qty, id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Item not found' });
    const [[row]] = await pool.query('SELECT * FROM cart WHERE id = ?', [id]);
    res.json(row);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update', details: err.message });
  }
});

// delete
router.delete('/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const pool = getPool();
    const [result] = await pool.query('DELETE FROM cart WHERE id = ?', [id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Item not found' });
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to remove', details: err.message });
  }
});

module.exports = router;
