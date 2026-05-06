const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const authenticate = require('../middleware/auth');

// Apply protection to all routes in this file
router.use(authenticate);

// ─── CATEGORIES (must be before /:id routes) ───────────────
router.get('/categories', async (req, res) => {
  try {
    const cats = await prisma.buildingCategory.findMany({ orderBy: { name: 'asc' } });
    res.json({ success: true, data: cats });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/categories', async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ success: false, message: 'Name required' });
    const cat = await prisma.buildingCategory.create({ data: { name } });
    res.json({ success: true, data: cat });
  } catch (err) {
    if (err.code === 'P2002') return res.status(400).json({ success: false, message: 'Category already exists' });
    res.status(500).json({ success: false, message: err.message });
  }
});

router.delete('/categories/:id', async (req, res) => {
  try {
    await prisma.buildingCategory.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ success: true, message: 'Category deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── OFFICES (must be before /:id) ────────────────────────
router.put('/offices/:id', async (req, res) => {
  try {
    const { name, floor, ipAddress } = req.body;
    const office = await prisma.office.update({
      where: { id: parseInt(req.params.id) },
      data: { name, floor: floor || null, ipAddress: ipAddress || null },
    });
    res.json({ success: true, data: office });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.delete('/offices/:id', async (req, res) => {
  try {
    await prisma.employee.deleteMany({ where: { officeId: parseInt(req.params.id) } });
    await prisma.office.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ success: true, message: 'Office deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/offices/:id/employees', async (req, res) => {
  try {
    const employees = await prisma.employee.findMany({
      where: { officeId: parseInt(req.params.id) },
      orderBy: { fullName: 'asc' },
    });
    res.json({ success: true, data: employees });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/offices/:id/employees', async (req, res) => {
  try {
    const { fullName, position, employeeId, email, contactNumber, macAddress, switchPost, ipAddress } = req.body;
    if (!fullName) return res.status(400).json({ success: false, message: 'Full name is required' });
    const employee = await prisma.employee.create({
      data: {
        fullName,
        position: position || null,
        employeeId: employeeId || null,
        email: email || null,
        contactNumber: contactNumber || null,
        macAddress: macAddress || null,
        switchPost: switchPost || null,
        ipAddress: ipAddress || null,
        officeId: parseInt(req.params.id),
      },
    });
    res.status(201).json({ success: true, data: employee });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── EQUIPMENT (must be before /:id) ──────────────────────
router.put('/equipment/:id', async (req, res) => {
  try {
    const eqId = parseInt(req.params.id);
    const { name, type, ipAddress } = req.body;

    // 1. Get current equipment to find previous IP
    const oldEq = await prisma.buildingEquipment.findUnique({ where: { id: eqId } });
    if (!oldEq) return res.status(404).json({ success: false, message: 'Equipment not found' });

    // 2. Perform updates in transaction
    const updatedEq = await prisma.$transaction(async (tx) => {
      // Update building equipment
      const eq = await tx.buildingEquipment.update({
        where: { id: eqId },
        data: { name, type, ipAddress: ipAddress || null },
      });

      // Update linked master Device if IP matches
      if (oldEq.ipAddress) {
        await tx.device.updateMany({
          where: { 
            ipAddress: oldEq.ipAddress,
            buildingId: oldEq.buildingId 
          },
          data: {
            name: name,
            type: type,
            ipAddress: (ipAddress || '').trim() || oldEq.ipAddress
          }
        });
      }

      return eq;
    });

    res.json({ success: true, data: updatedEq });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.delete('/equipment/:id', async (req, res) => {
  try {
    const eqId = parseInt(req.params.id);
    
    // 1. Get equipment first to find IP and building
    const eq = await prisma.buildingEquipment.findUnique({ where: { id: eqId } });
    if (!eq) return res.status(404).json({ success: false, message: 'Equipment not found' });

    // 2. Transaction to delete from both tables if IP matches
    await prisma.$transaction(async (tx) => {
      // Delete the equipment record
      await tx.buildingEquipment.delete({ where: { id: eqId } });

      // Find and delete the master Device record if it exists with same IP and building
      if (eq.ipAddress) {
        await tx.device.deleteMany({
          where: { 
            ipAddress: eq.ipAddress,
            buildingId: eq.buildingId
          }
        });
      }
    });

    res.json({ success: true, message: 'Equipment and linked device deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── EMPLOYEES (must be before /:id) ──────────────────────
router.put('/employees/:id', async (req, res) => {
  try {
    const { fullName, position, employeeId, email, contactNumber, macAddress, switchPost, ipAddress } = req.body;
    const employee = await prisma.employee.update({
      where: { id: parseInt(req.params.id) },
      data: {
        fullName,
        position: position || null,
        employeeId: employeeId || null,
        email: email || null,
        contactNumber: contactNumber || null,
        macAddress: macAddress || null,
        switchPost: switchPost || null,
        ipAddress: ipAddress || null,
      },
    });
    res.json({ success: true, data: employee });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.delete('/employees/:id', async (req, res) => {
  try {
    await prisma.employee.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ success: true, message: 'Employee deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── BUILDINGS ─────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const buildings = await prisma.building.findMany({
      orderBy: { name: 'asc' },
      include: {
        offices: {
          orderBy: { name: 'asc' },
          include: { employees: { orderBy: { fullName: 'asc' } } },
        },
        equipment: { orderBy: { name: 'asc' } },
      },
    });
    res.json({ success: true, data: buildings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const building = await prisma.building.findUnique({
      where: { id: parseInt(req.params.id) },
      include: {
        offices: {
          orderBy: { name: 'asc' },
          include: { employees: { orderBy: { fullName: 'asc' } } },
        },
        equipment: { orderBy: { name: 'asc' } },
      },
    });
    if (!building) return res.status(404).json({ success: false, message: 'Building not found' });
    res.json({ success: true, data: building });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { name, location, category } = req.body;
    if (!name) return res.status(400).json({ success: false, message: 'Building name is required' });
    const building = await prisma.building.create({
      data: { name, location: location || null, category: category || null },
    });
    res.status(201).json({ success: true, data: building });
  } catch (error) {
    if (error.code === 'P2002') return res.status(400).json({ success: false, message: 'Building name already exists' });
    res.status(500).json({ success: false, message: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { name, location, category } = req.body;
    const building = await prisma.building.update({
      where: { id: parseInt(req.params.id) },
      data: { name, location: location || null, category: category || null },
    });
    res.json({ success: true, data: building });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const buildingId = parseInt(req.params.id);
    
    await prisma.$transaction(async (tx) => {
      // 1. Delete all employees in all offices of this building
      const offices = await tx.office.findMany({ where: { buildingId } });
      const officeIds = offices.map(o => o.id);
      
      await tx.employee.deleteMany({
        where: { officeId: { in: officeIds } }
      });

      // 2. Delete all equipment in this building
      await tx.buildingEquipment.deleteMany({ where: { buildingId } });

      // 3. Delete all offices in this building
      await tx.office.deleteMany({ where: { buildingId } });

      // 4. Finally delete the building
      await tx.building.delete({ where: { id: buildingId } });
    });

    res.json({ success: true, message: 'Building and all related data deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/:id/offices', async (req, res) => {
  try {
    const { name, floor, ipAddress } = req.body;
    if (!name) return res.status(400).json({ success: false, message: 'Office name is required' });
    const office = await prisma.office.create({
      data: { name, floor: floor || null, ipAddress: ipAddress || null, buildingId: parseInt(req.params.id) },
    });
    res.status(201).json({ success: true, data: office });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/:id/equipment', async (req, res) => {
  try {
    const { name, type, ipAddress } = req.body;
    if (!name || !type) return res.status(400).json({ success: false, message: 'Name and type are required' });
    const equipment = await prisma.buildingEquipment.create({
      data: { name, type, ipAddress: ipAddress || null, buildingId: parseInt(req.params.id) },
    });
    res.status(201).json({ success: true, data: equipment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;