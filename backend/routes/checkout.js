// backend/routes/checkout.js
const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { getPool } = require('../db');
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const router = express.Router();

function sanitizeName(name='') {
  return name.replace(/[^a-z0-9_\-]/gi, '_').substring(0, 40);
}

async function generateInvoicePdf(order) {
  const invoicesDir = path.join(__dirname, '..', 'invoices');
  if (!fs.existsSync(invoicesDir)) fs.mkdirSync(invoicesDir, { recursive: true });

  const safeName = sanitizeName(order.customer?.name || 'customer');
  const fileName = `invoice_${safeName}_${order.id}.pdf`;
  const filePath = path.join(invoicesDir, fileName);

  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: 'A4', margin: 40 });
      const stream = fs.createWriteStream(filePath);
      doc.pipe(stream);

      // Header
      const logo = path.join(__dirname, '..', 'assets', 'vibe-logo.png');
      if (fs.existsSync(logo)) { try { doc.image(logo, 40, 40, { width: 90 }); } catch(e){} }
      doc.fontSize(20).text('Vibe Store', 140, 50);

      doc.moveDown(2);
      doc.fontSize(10).text(`Order ID: ${order.id}`, { align: 'right' });
      doc.text(`Date: ${new Date(order.timestamp).toLocaleString()}`, { align: 'right' });
      doc.moveDown();

      // Customer
      doc.fontSize(12).text('Bill To:', { underline: true });
      const c = order.customer || {};
      doc.fontSize(10).text(c.name || 'Guest');
      if (c.email) doc.text(`Email: ${c.email}`);
      if (c.phone) doc.text(`Phone: ${c.phone}`);
      if (c.address) doc.text(`Address: ${c.address}`);
      if (c.pincode) doc.text(`Pincode: ${c.pincode}`);
      doc.moveDown();

      // Items
      doc.fontSize(11).text('Items', { underline: true });
      doc.moveDown(0.3);
      const startX = 40, qtyX = 360, priceX = 430, totalX = 500;
      doc.fontSize(10).text('Item', startX); doc.text('Qty', qtyX); doc.text('Price', priceX); doc.text('Total', totalX);
      doc.moveDown(0.5);

      let subtotal = 0;
      order.items.forEach(it => {
        const itemTotal = Number(it.price) * Number(it.qty);
        subtotal += itemTotal;
        doc.text(it.name, startX, doc.y, { width: 300 });
        doc.text(String(it.qty), qtyX);
        doc.text(`₹${Number(it.price).toFixed(2)}`, priceX);
        doc.text(`₹${itemTotal.toFixed(2)}`, totalX);
        doc.moveDown(0.7);
      });

      doc.moveDown(0.6);
      const taxRate = 0.18;
      const tax = subtotal * taxRate;
      const grand = subtotal + tax;
      doc.text(`Subtotal: ₹${subtotal.toFixed(2)}`, { align: 'right' });
      doc.text(`Tax (18%): ₹${tax.toFixed(2)}`, { align: 'right' });
      doc.fontSize(13).text(`Grand Total: ₹${grand.toFixed(2)}`, { align: 'right', underline: true });

      doc.moveDown();
      doc.fontSize(10).text('Thank you for shopping with Vibe Store!', { align: 'center' });

      doc.end();
      stream.on('finish', ()=> resolve({ filePath, fileName }));
      stream.on('error', (err)=> reject(err));
    } catch (err) {
      reject(err);
    }
  });
}

// POST /api/checkout
router.post('/', async (req, res) => {
  try {
    // Accept form: cartItems, name, email, phone, address, pincode, state
    const { cartItems, name, email, phone, address, pincode, state } = req.body;
    if (!Array.isArray(cartItems) || cartItems.length === 0) {
      return res.status(400).json({ error: 'Empty cart' });
    }
    const total = cartItems.reduce((s,it)=> s + Number(it.price)*Number(it.qty), 0);
    const id = uuidv4();
    const timestamp = new Date();

    const pool = getPool();
    await pool.query('INSERT INTO orders (id, total, timestamp, name, email, items) VALUES (?, ?, ?, ?, ?, ?)',
      [id, total, timestamp, name || 'Guest', email || null, JSON.stringify(cartItems)]
    );

    // clear cart
    await pool.query('DELETE FROM cart');

    const receipt = { id, total, timestamp: timestamp.toISOString(), items: cartItems, customer: { name, email, phone, address, pincode, state } };

    const { filePath, fileName } = await generateInvoicePdf({ id, timestamp, items: cartItems, customer: { name, email, phone, address, pincode, state } });

    res.json({ receipt, invoiceFileName: fileName });
  } catch (err) {
    console.error('POST /api/checkout error', err);
    res.status(500).json({ error: 'Checkout failed', details: err.message });
  }
});

// GET invoice: stream file
router.get('/invoice/:fileName', async (req, res) => {
  try {
    const { fileName } = req.params;
    const filePath = path.join(__dirname, '..', 'invoices', fileName);
    if (!fs.existsSync(filePath)) return res.status(404).json({ error: 'Not found' });
    res.download(filePath, fileName);
  } catch (err) {
    console.error('GET /api/checkout/invoice error', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
