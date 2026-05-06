const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const authenticate = require('../middleware/auth');
const { pingSingleDevice } = require('../services/pingService');

const prisma = new PrismaClient();

// Apply protection to all routes in this file
router.use(authenticate);

// ─── GET ALL DEVICES ───────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const devices = await prisma.device.findMany({
      orderBy: { name: 'asc' }
    });
    res.json({ success: true, data: devices });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ─── GET SINGLE DEVICE ─────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const device = await prisma.device.findUnique({
      where: { id: parseInt(req.params.id) }
    });
    if (!device) {
      return res.status(404).json({ success: false, message: 'Device not found' });
    }
    res.json({ success: true, data: device });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ─── ADD NEW DEVICE ────────────────────────────────────────
router.post('/', async (req, res) => {
  try {
    const {
      name, ipAddress, type, location,
      remarks, deviceName, username,
      password, wifiPassword,
      connectedToIp, connectedToName,
      buildingId, officeId
    } = req.body;

    if (!name || !ipAddress || !type) {
      return res.status(400).json({
        success: false,
        message: 'Name, IP address, and type are required'
      });
    }

    // If buildingId is provided, get the building name to set as location if location is empty
    let finalLocation = location;
    if (buildingId && !finalLocation) {
      const b = await prisma.building.findUnique({ where: { id: parseInt(buildingId) } });
      if (b) finalLocation = b.name;
    }

    const device = await prisma.device.create({
      data: {
        name, ipAddress: ipAddress.trim(), type,
        location: finalLocation || null,
        remarks: remarks || null,
        deviceName: deviceName || null,
        username: username || null,
        password: password || null,
        wifiPassword: wifiPassword || null,
        connectedToIp: connectedToIp || null,
        connectedToName: connectedToName || null,
        buildingId: buildingId ? parseInt(buildingId) : null,
        officeId: officeId ? parseInt(officeId) : null,
        status: 'unknown'
      }
    });

    // If buildingId is provided, also add to BuildingEquipment
    if (buildingId) {
      await prisma.buildingEquipment.create({
        data: {
          buildingId: parseInt(buildingId),
          type,
          name,
          ipAddress: ipAddress.trim(),
          status: 'unknown'
        }
      });
    }

    // Trigger immediate ping check for the new device
    // io is attached to app in index.js, but let's make sure we pass it
    const io = req.app.get('io');
    if (io) {
      // Don't await this, let it run in background so response is fast
      pingSingleDevice(device.id, io);
    }

    res.status(201).json({ success: true, data: device });
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(400).json({
        success: false,
        message: 'A device with this IP address already exists'
      });
    }
    res.status(500).json({ success: false, message: error.message });
  }
});

// ─── EDIT DEVICE ───────────────────────────────────────────
router.put('/:id', async (req, res) => {
  try {
    const {
      name, ipAddress, type, location,
      remarks, deviceName, username,
      password, wifiPassword,
      connectedToIp, connectedToName,
      status
    } = req.body;

    const device = await prisma.device.update({
      where: { id: parseInt(req.params.id) },
      data: {
        ...(name && { name }),
        ...(ipAddress && { ipAddress: ipAddress.trim() }),
        ...(type && { type }),
        location: location || null,
        remarks: remarks || null,
        deviceName: deviceName || null,
        username: username || null,
        password: password || null,
        wifiPassword: wifiPassword || null,
        connectedToIp: connectedToIp || null,
        connectedToName: connectedToName || null,
        ...(status && { status }),
      }
    });

    res.json({ success: true, data: device });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({
        success: false,
        message: 'Device not found'
      });
    }
    res.status(500).json({ success: false, message: error.message });
  }
});

// ─── DELETE DEVICE ─────────────────────────────────────────
router.delete('/:id', async (req, res) => {
  try {
    const deviceId = parseInt(req.params.id);

    // 1. Find device first to get buildingId and ipAddress
    const device = await prisma.device.findUnique({
      where: { id: deviceId }
    });

    if (!device) {
      return res.status(404).json({ success: false, message: 'Device not found' });
    }

    // 2. If linked to a building, remove from BuildingEquipment too
    if (device.buildingId && device.ipAddress) {
      await prisma.buildingEquipment.deleteMany({
        where: {
          buildingId: device.buildingId,
          ipAddress: device.ipAddress
        }
      });
    }

    // 3. Delete logs and the device itself
    await prisma.statusLog.deleteMany({
      where: { deviceId }
    });

    await prisma.device.delete({
      where: { id: deviceId }
    });

    res.json({ success: true, message: 'Device and linked equipment deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ─── PING TOOL ─────────────────────────────────────────────
router.post('/tools/ping', async (req, res) => {
  const { ipAddress } = req.body;
  if (!ipAddress) {
    return res.status(400).json({ message: 'Address is required' });
  }
  try {
    const ping = require('ping');
    const result = await ping.promise.probe(ipAddress.trim(), { timeout: 5 });
    res.json({
      alive: result.alive,
      avg: result.avg,
      min: result.min,
      max: result.max,
      packetLoss: result.packetLoss,
      output: result.output,
    });
  } catch (err) {
    res.status(500).json({ success: false, output: err.message });
  }
});

// ─── TRACEROUTE TOOL ───────────────────────────────────────
router.post('/tools/traceroute', async (req, res) => {
  let { ipAddress } = req.body;
  if (!ipAddress) return res.status(400).json({ message: 'Address is required' });
  
  ipAddress = ipAddress.trim();

  try {
    const { exec } = require('child_process');
    const isWin = process.platform === 'win32';
    const cmd = isWin ? `tracert -h 15 -d ${ipAddress}` : `traceroute -m 15 -n ${ipAddress}`;
    
    // Increased timeout to 120 seconds
    exec(cmd, { timeout: 120000 }, (error, stdout, stderr) => {
      // Even if there's an error (like a timeout or non-zero exit code), 
      // we want to return whatever output was captured.
      const output = (stdout || '') + (stderr || '');
      res.json({ 
        output: output || (error ? error.message : 'No output received.'),
        error: !!error
      });
    });
  } catch (err) {
    res.status(500).json({ output: err.message });
  }
});

// ─── PING DEVICE ───────────────────────────────────────────
// URL: POST http://localhost:5000/api/devices/:id/ping
router.post('/:id/ping', async (req, res) => {
  try {
    const device = await prisma.device.findUnique({
      where: { id: parseInt(req.params.id) }
    });
    if (!device) {
      return res.status(404).json({ success: false, message: 'Device not found' });
    }
    const ping = require('ping');
    const extra = process.platform === 'win32' ? ['-n', '4'] : ['-c', '4'];
    const result = await ping.promise.probe(device.ipAddress.trim(), {
      timeout: 10,
      extra: extra,
    });
    res.json({
      success: true,
      data: {
        host: device.ipAddress,
        alive: result.alive,
        time: result.time,
        min: result.min,
        max: result.max,
        avg: result.avg,
        packetLoss: result.packetLoss,
        output: result.output,
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;