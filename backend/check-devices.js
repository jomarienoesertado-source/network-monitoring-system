const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

(async () => {
  try {
    const devices = await prisma.device.findMany({ select: { ipAddress: true, name: true, type: true } });
    console.log('Existing devices in database: ' + devices.length);
    devices.forEach(d => console.log('  ' + d.ipAddress + ' - ' + d.name + ' (' + d.type + ')'));
    await prisma.$disconnect();
  } catch (e) {
    console.error('Error:', e.message);
    process.exit(1);
  }
})();
