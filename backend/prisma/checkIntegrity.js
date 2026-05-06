const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
require('dotenv').config();

async function checkIntegrity() {
  console.log('--- System Integrity Check ---');

  // 1. Check for Devices with broken Building/Office links
  const devices = await prisma.device.findMany();
  let brokenBuildingLinks = 0;
  let brokenOfficeLinks = 0;
  
  for (const d of devices) {
    if (d.buildingId) {
      const b = await prisma.building.findUnique({ where: { id: d.buildingId } });
      if (!b) brokenBuildingLinks++;
    }
    if (d.officeId) {
      const o = await prisma.office.findUnique({ where: { id: d.officeId } });
      if (!o) brokenOfficeLinks++;
    }
  }
  console.log(`Devices with broken Building links: ${brokenBuildingLinks}`);
  console.log(`Devices with broken Office links: ${brokenOfficeLinks}`);

  // 2. Check for duplicate IPs
  const ips = devices.map(d => d.ipAddress);
  const duplicates = ips.filter((ip, index) => ips.indexOf(ip) !== index);
  console.log(`Duplicate Device IPs found: ${duplicates.length} ${duplicates.length > 0 ? '(' + duplicates.join(', ') + ')' : ''}`);

  // 3. Check for empty buildings
  const buildings = await prisma.building.findMany({ include: { offices: true, equipment: true } });
  const emptyBuildings = buildings.filter(b => b.offices.length === 0 && b.equipment.length === 0);
  console.log(`Buildings with no offices or equipment: ${emptyBuildings.length}`);

  // 4. Check for orphaned offices (BuildingId is mandatory but we check if ID exists)
  const offices = await prisma.office.findMany();
  let brokenOfficeBuildingLinks = 0;
  for (const o of offices) {
    const b = await prisma.building.findUnique({ where: { id: o.buildingId } });
    if (!b) brokenOfficeBuildingLinks++;
  }
  console.log(`Offices with broken Building links: ${brokenOfficeBuildingLinks}`);

  console.log('\n--- Environment & Config Check ---');
  console.log(`JWT_SECRET present: ${!!process.env.JWT_SECRET}`);
  console.log(`DATABASE_URL present: ${!!process.env.DATABASE_URL}`);
  
  console.log('\nCheck complete.');
}

checkIntegrity()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
