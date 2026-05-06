const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const authenticate = require('../middleware/auth');

const prisma = new PrismaClient();

// Apply protection to all routes in this file
router.use(authenticate);

// ─── GET ALL LOGS ──────────────────────────────────────────
// URL: GET http://localhost:5000/api/logs
router.get('/', async (req, res) => {
  try {
    const logs = await prisma.statusLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100,
      include: {
        device: {
          select: { name: true, ipAddress: true, type: true }
        }
      }
    });
    res.json({ success: true, data: logs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ─── GET LOGS FOR ONE DEVICE ───────────────────────────────
// URL: GET http://localhost:5000/api/logs/device/1
router.get('/device/:id', async (req, res) => {
  try {
    const logs = await prisma.statusLog.findMany({
      where: { deviceId: parseInt(req.params.id) },
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: {
        device: {
          select: { name: true, ipAddress: true, type: true }
        }
      }
    });
    res.json({ success: true, data: logs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ─── CREATE RECOVERY LOG ───────────────────────────────────
// URL: POST http://localhost:5000/api/logs/recovery
router.post('/recovery', async (req, res) => {
  try {
    const { deviceId, message } = req.body;

    if (!deviceId) {
      return res.status(400).json({
        success: false,
        message: 'deviceId is required'
      });
    }

    const log = await prisma.statusLog.create({
      data: {
        deviceId: parseInt(deviceId),
        status: 'up',
        message: message || 'Device manually marked as recovered.',
      },
      include: {
        device: {
          select: { name: true, ipAddress: true, type: true }
        }
      }
    });

    res.json({ success: true, data: log });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;