const ping = require('ping');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Ping a single host and return 'up' or 'down' with retry logic
async function pingHost(ipAddress, name) {
  if (!ipAddress) return 'down';

  const maxAttempts = 2; // Reduced from 3 to speed up cycle
  let attempts = 0;

  while (attempts < maxAttempts) {
    attempts++;
    try {
      const extra = process.platform === 'win32' ? ['-n', '1'] : ['-c', '1'];
      const result = await ping.promise.probe(ipAddress, {
        timeout: 2,
        extra: extra
      });
      
      if (result.alive) return 'up';
      
      if (attempts < maxAttempts) {
        await new Promise(resolve => setTimeout(resolve, 300));
      }
    } catch (error) {
      console.log(`Error pinging ${name || ipAddress} attempt ${attempts}:`, error.message);
    }
  }
  return 'down';
}

// Function to ping a single device immediately (used when a device is first added)
async function pingSingleDevice(deviceId, io) {
  try {
    const device = await prisma.device.findUnique({ where: { id: deviceId } });
    if (!device) return;

    const newStatus = await pingHost(device.ipAddress, device.name);
    
    await prisma.device.update({
      where: { id: device.id },
      data: { status: newStatus, updatedAt: new Date() },
    });

    if (newStatus === 'up') {
      await prisma.statusLog.create({
        data: {
          deviceId: device.id,
          status: newStatus,
          message: `${device.name} detected ONLINE immediately after adding.`
        },
      });
    }

    io.emit('device_status_changed', {
      id: device.id,
      name: device.name,
      ipAddress: device.ipAddress,
      status: newStatus,
      type: 'device'
    });

    // Also update building equipment if linked
    if (device.buildingId) {
      await prisma.buildingEquipment.updateMany({
        where: { buildingId: device.buildingId, ipAddress: device.ipAddress },
        data: { status: newStatus, updatedAt: new Date() }
      });
      io.emit('equipment_status_changed', {
        id: device.id, 
        name: device.name,
        ipAddress: device.ipAddress,
        status: newStatus,
        type: 'equipment'
      });
    }

    console.log(`[Immediate Ping] ${device.name} (${device.ipAddress}) → ${newStatus.toUpperCase()}`);
  } catch (err) {
    console.error('Error in immediate ping:', err.message);
  }
}

// Optimized Ping all devices and employees and update their status
async function runPingCycle(io) {
  const startTime = Date.now();
  console.log(`\n--- Global Ping cycle started at ${new Date().toLocaleTimeString()} ---`);

  try {
    // 1. Gather all unique IPs and their related entities
    const [devices, employees, offices, equipment] = await Promise.all([
      prisma.device.findMany(),
      prisma.employee.findMany({ where: { ipAddress: { not: null, not: '' } } }),
      prisma.office.findMany({ where: { ipAddress: { not: null, not: '' } } }),
      prisma.buildingEquipment.findMany({ where: { ipAddress: { not: null, not: '' } } })
    ]);

    const ipMap = new Map(); // ip -> { status: string, entities: [] }

    const addEntity = (ip, type, data) => {
      if (!ip) return;
      const cleanIp = ip.trim();
      if (!ipMap.has(cleanIp)) {
        ipMap.set(cleanIp, { status: 'unknown', entities: [] });
      }
      ipMap.get(cleanIp).entities.push({ type, data });
    };

    devices.forEach(d => addEntity(d.ipAddress, 'device', d));
    employees.forEach(e => addEntity(e.ipAddress, 'employee', e));
    offices.forEach(o => addEntity(o.ipAddress, 'office', o));
    equipment.forEach(eq => addEntity(eq.ipAddress, 'equipment', eq));

    const uniqueIps = Array.from(ipMap.keys());
    console.log(`Pinging ${uniqueIps.length} unique IPs for ${devices.length + employees.length + offices.length + equipment.length} entities.`);

    // 2. Ping unique IPs in smaller chunks to avoid overwhelming the system
    const chunkSize = 15;
    for (let i = 0; i < uniqueIps.length; i += chunkSize) {
      const chunk = uniqueIps.slice(i, i + chunkSize);
      await Promise.all(chunk.map(async (ip) => {
        const status = await pingHost(ip);
        ipMap.get(ip).status = status;
      }));
    }

    // 3. Update database and emit events for changed statuses
    const updates = [];

    for (const [ip, result] of ipMap.entries()) {
      for (const entity of result.entities) {
        const { type, data } = entity;
        const newStatus = result.status;
        let currentStatus = '';

        if (type === 'device') currentStatus = data.status;
        else if (type === 'employee') currentStatus = data.deviceStatus;
        else if (type === 'office') currentStatus = data.deviceStatus;
        else if (type === 'equipment') currentStatus = data.status;

        if (newStatus !== currentStatus) {
          // Add to batch updates
          if (type === 'device') {
            updates.push(prisma.device.update({ where: { id: data.id }, data: { status: newStatus, updatedAt: new Date() } }));
            updates.push(prisma.statusLog.create({
              data: {
                deviceId: data.id,
                status: newStatus,
                message: `${data.name} changed from ${data.status} to ${newStatus}`
              }
            }));
            io.emit('device_status_changed', { id: data.id, name: data.name, ipAddress: ip, status: newStatus, type: 'device' });
          } 
          else if (type === 'employee') {
            updates.push(prisma.employee.update({ where: { id: data.id }, data: { deviceStatus: newStatus, updatedAt: new Date() } }));
            io.emit('employee_status_changed', { id: data.id, name: data.fullName, ipAddress: ip, status: newStatus, type: 'employee' });
          }
          else if (type === 'office') {
            updates.push(prisma.office.update({ where: { id: data.id }, data: { deviceStatus: newStatus, updatedAt: new Date() } }));
            io.emit('office_status_changed', { id: data.id, name: data.name, ipAddress: ip, status: newStatus, type: 'office' });
          }
          else if (type === 'equipment') {
            updates.push(prisma.buildingEquipment.update({ where: { id: data.id }, data: { status: newStatus, updatedAt: new Date() } }));
            io.emit('equipment_status_changed', { id: data.id, name: data.name, ipAddress: ip, status: newStatus, type: 'equipment' });
          }
          
          console.log(`[${type.toUpperCase()}] ${data.name || data.fullName} (${ip}) → ${newStatus.toUpperCase()}`);
        }
      }
    }

    if (updates.length > 0) {
      await prisma.$transaction(updates);
    }

    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    console.log(`--- Ping cycle finished in ${duration}s at ${new Date().toLocaleTimeString()} ---\n`);
  } catch (error) {
    console.log('Ping cycle error:', error.message);
  }
}

function startPingService(io) {
  console.log('Ping service started — checking all entities every 10 seconds');
  
  const scheduleNext = () => {
    runPingCycle(io).finally(() => {
      // Schedule the next run 10 seconds after the current one completes
      setTimeout(scheduleNext, 10000);
    });
  };

  scheduleNext();
}

module.exports = { startPingService, pingSingleDevice };