const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const authenticate = require('../middleware/auth');

const prisma = new PrismaClient();

// Apply protection to all routes in this file
router.use(authenticate);

// We store the diagram layout as a JSON string in a simple key-value table
// Since you don't have a settings table, we'll use a file-based approach

const fs = require('fs');
const path = require('path');
const LAYOUT_FILE = path.join(__dirname, '../diagram-layout.json');

// ── GET diagram layout ─────────────────────────────────────
router.get('/layout', (req, res) => {
  try {
    if (fs.existsSync(LAYOUT_FILE)) {
      const data = JSON.parse(fs.readFileSync(LAYOUT_FILE, 'utf8'));
      res.json({ success: true, data });
    } else {
      res.json({ success: true, data: null });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── SAVE diagram layout ────────────────────────────────────
router.post('/layout', (req, res) => {
  try {
    const { idfData, apColumns, vlanDeptData } = req.body;
    const layout = { idfData, apColumns, vlanDeptData, updatedAt: new Date() };
    fs.writeFileSync(LAYOUT_FILE, JSON.stringify(layout, null, 2));
    res.json({ success: true, message: 'Diagram layout saved.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;