const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('--- Cleaning up existing data ---');
  await prisma.statusLog.deleteMany({});
  await prisma.buildingEquipment.deleteMany({});
  await prisma.employee.deleteMany({});
  await prisma.office.deleteMany({});
  await prisma.building.deleteMany({});
  await prisma.buildingCategory.deleteMany({});
  await prisma.device.deleteMany({});
  console.log('✔ Database cleared.');

  const devices = [
    // ISPs (3)
    { name: 'GLOBE', ipAddress: '124.6.177.154', type: 'ISP', location: 'External' },
    { name: 'PLDT', ipAddress: '210.5.115.106', type: 'ISP', location: 'External' },
    { name: 'DICT', ipAddress: '10.2.47.1', type: 'ISP', location: 'External' },

    // Core Infrastructure (3)
    { name: 'CORE SWITCH', ipAddress: '172.16.100.1', type: 'Switch', location: 'Server Room' },
    { name: 'FIREWALL/SOPHOS', ipAddress: '172.16.100.254', type: 'Firewall', location: 'Server Room' },
    { name: 'IP PBX', ipAddress: '172.16.11.1', type: 'PBX', location: 'Server Room' },

    // VLANs — Top Level (4)
    { name: 'VIP_WIFI_VLAN', ipAddress: '172.16.30.1', type: 'VLAN', location: 'Server Room' },
    { name: 'EMP_WIFI_VLAN', ipAddress: '172.16.32.1', type: 'VLAN', location: 'Server Room' },
    { name: 'GUEST_WIFI_VLAN', ipAddress: '172.16.40.1', type: 'VLAN', location: 'Server Room' },
    { name: 'SERVER_VLAN', ipAddress: '172.16.50.1', type: 'VLAN', location: 'Server Room' },

    // IDF Access Switches (12)
    { name: 'TFLC ACCESS SWITCH', ipAddress: '172.16.100.2', type: 'Switch', location: 'TFLC' },
    { name: 'ENG ACCESS SWITCH', ipAddress: '172.16.100.3', type: 'Switch', location: 'Engineering' },
    { name: 'PA/PSWDO ACCESS SWITCH', ipAddress: '172.16.100.4', type: 'Switch', location: 'PA/PSWDO' },
    { name: 'FINANCE ACCESS SWITCH', ipAddress: '172.16.100.5', type: 'Switch', location: 'Finance' },
    { name: 'GUEST HOUSE ACCESS SW', ipAddress: '172.16.100.6', type: 'Switch', location: 'Guest House' },
    { name: 'KAMARANAN ACCESS SW', ipAddress: '172.16.100.7', type: 'Switch', location: 'Kamaranan' },
    { name: 'HR ACCESS SWITCH', ipAddress: '172.16.100.8', type: 'Switch', location: 'HR' },
    { name: 'CLINIC ACCESS SWITCH', ipAddress: '172.16.100.9', type: 'Switch', location: 'Clinic' },
    { name: 'SP ACCESS SWITCH', ipAddress: '172.16.100.10', type: 'Switch', location: 'SP Building' },
    { name: 'GSO ACCESS SWITCH', ipAddress: '172.16.100.11', type: 'Switch', location: 'GSO' },
    { name: 'MAIN BLD ACCESS SWITCH', ipAddress: '172.16.100.12', type: 'Switch', location: 'Main Building' },
    { name: 'PGC MAIN ACCESS SWITCH', ipAddress: '172.16.100.14', type: 'Switch', location: 'PPDO' },

    // Department VLANs (12)
    { name: 'TFLC_VLAN', ipAddress: '172.16.12.1', type: 'VLAN', location: 'TFLC' },
    { name: 'ENG_VLAN', ipAddress: '172.16.10.1', type: 'VLAN', location: 'Engineering' },
    { name: 'PA/PSWDO_VLAN', ipAddress: '172.16.13.1', type: 'VLAN', location: 'PA/PSWDO' },
    { name: 'FINANCE_VLAN', ipAddress: '172.16.14.1', type: 'VLAN', location: 'Finance' },
    { name: 'GUEST_HOUSE_VLAN', ipAddress: '172.16.15.1', type: 'VLAN', location: 'Guest House' },
    { name: 'KAMARANAN_VLAN', ipAddress: '172.16.16.1', type: 'VLAN', location: 'Kamaranan' },
    { name: 'HR_VLAN', ipAddress: '172.16.17.1', type: 'VLAN', location: 'HR' },
    { name: 'CLINIC_VLAN', ipAddress: '172.16.18.1', type: 'VLAN', location: 'Clinic' },
    { name: 'SP_VLAN', ipAddress: '172.16.19.1', type: 'VLAN', location: 'SP Building' },
    { name: 'GSO_VLAN', ipAddress: '172.16.20.1', type: 'VLAN', location: 'GSO' },
    { name: 'MAINBLDG_VLAN', ipAddress: '172.16.21.1', type: 'VLAN', location: 'Main Building' },
    { name: 'PGC_VLAN', ipAddress: '172.16.30.127', type: 'VLAN', location: 'PPDO' },

    // TFLC Access Points (2)
    { name: 'AP 19 - TFLC GROUND FLOOR', ipAddress: '172.16.100.119', type: 'Access Point', location: 'TFLC' },
    { name: 'AP 20 - TFLC 2ND FLOOR', ipAddress: '172.16.100.120', type: 'Access Point', location: 'TFLC' },

    // Engineering Access Points + Antennas (5)
    { name: 'AP 4 - ENG GROUND FLOOR', ipAddress: '172.16.100.104', type: 'Access Point', location: 'Engineering' },
    { name: 'AP 5 - ENG 2ND FLOOR', ipAddress: '172.16.100.105', type: 'Access Point', location: 'Engineering' },
    { name: 'AP 6 - ENG 2ND FLOOR', ipAddress: '172.16.100.106', type: 'Access Point', location: 'Engineering' },
    { name: 'PHO ANTENNA', ipAddress: '172.16.10.100', type: 'Antenna', location: 'Engineering' },
    { name: 'GASAT ANTENNA', ipAddress: '172.16.10.45', type: 'Antenna', location: 'Engineering' },

    // PA / PSWDO Access Point (1)
    { name: 'AP 7 - PSWDO GROUND FLOOR', ipAddress: '172.16.100.107', type: 'Access Point', location: 'PA/PSWDO' },

    // Finance Access Points (4)
    { name: 'AP 8 - FINANCE GROUND FLOOR', ipAddress: '172.16.100.108', type: 'Access Point', location: 'Finance' },
    { name: 'AP 9 - FINANCE GROUND FLOOR', ipAddress: '172.16.100.109', type: 'Access Point', location: 'Finance' },
    { name: 'AP 10 - FINANCE 2ND FLOOR', ipAddress: '172.16.100.110', type: 'Access Point', location: 'Finance' },
    { name: 'AP 11 - FINANCE 2ND FLOOR', ipAddress: '172.16.100.111', type: 'Access Point', location: 'Finance' },

    // Guest House Access Points + Satellite (4)
    { name: 'AP 12 - GUEST HOUSE GF', ipAddress: '172.16.100.112', type: 'Access Point', location: 'Guest House' },
    { name: 'AP 13 - GUEST HOUSE GF', ipAddress: '172.16.100.113', type: 'Access Point', location: 'Guest House' },
    { name: 'AP 14 - GUEST HOUSE GF', ipAddress: '172.16.100.114', type: 'Access Point', location: 'Guest House' },
    { name: 'PPDO Satellite', ipAddress: '172.16.16.19', type: 'Antenna', location: 'Guest House' },

    // Kamaranan Access Points (2)
    { name: 'AP 28 - KAMARANAN 1F', ipAddress: '172.16.100.128', type: 'Access Point', location: 'Kamaranan' },
    { name: 'AP 32 - KAMARANAN 2F', ipAddress: '172.16.100.132', type: 'Access Point', location: 'Kamaranan' },

    // HR Access Points (4)
    { name: 'AP 15 - HR GROUND FLOOR', ipAddress: '172.16.100.115', type: 'Access Point', location: 'HR' },
    { name: 'AP 16 - HR 2ND FLOOR', ipAddress: '172.16.100.116', type: 'Access Point', location: 'HR' },
    { name: 'AP 17 - HR 2ND FLOOR', ipAddress: '172.16.100.117', type: 'Access Point', location: 'HR' },
    { name: 'AP 18 - HR 2ND FLOOR', ipAddress: '172.16.100.118', type: 'Access Point', location: 'HR' },

    // Clinic Access Points (3)
    { name: 'AP 1 - CLINIC', ipAddress: '172.16.100.101', type: 'Access Point', location: 'Clinic' },
    { name: 'AP 2 - CLINIC', ipAddress: '172.16.100.102', type: 'Access Point', location: 'Clinic' },
    { name: 'AP 3 - CLINIC', ipAddress: '172.16.100.103', type: 'Access Point', location: 'Clinic' },

    // SP Access Points (3)
    { name: 'AP 21 - SP GROUND FLOOR', ipAddress: '172.16.100.121', type: 'Access Point', location: 'SP Building' },
    { name: 'AP 22 - SP GROUND FLOOR', ipAddress: '172.16.100.122', type: 'Access Point', location: 'SP Building' },
    { name: 'AP 23 - SP GROUND FLOOR', ipAddress: '172.16.100.23', type: 'Access Point', location: 'SP Building' },

    // GSO Access Points (4)
    { name: 'AP 24 - GSO GROUND FLOOR', ipAddress: '172.16.100.124', type: 'Access Point', location: 'GSO' },
    { name: 'AP 25 - GSO GROUND FLOOR', ipAddress: '172.16.100.125', type: 'Access Point', location: 'GSO' },
    { name: 'AP 26 - GSO GROUND FLOOR', ipAddress: '172.16.100.126', type: 'Access Point', location: 'GSO' },
    { name: 'AP 31 - INFO SYS. UNIT', ipAddress: '172.16.100.131', type: 'Access Point', location: 'GSO' },

    // Main Building Access Points (13)
    { name: 'AP 27 - Conference Room', ipAddress: '172.16.100.127', type: 'Access Point', location: 'Main Building' },
    { name: 'AP 28 - KAMAROV OFFICE', ipAddress: '172.16.100.88', type: 'Access Point', location: 'Main Building' },
    { name: 'AP 29 - PROV ADMIN', ipAddress: '172.16.100.129', type: 'Access Point', location: 'Main Building' },
    { name: 'AP 30 - INTERNAL AUDIT UNIT', ipAddress: '172.16.100.130', type: 'Access Point', location: 'Main Building' },
    { name: 'AP 33 - ATTY. CHARO', ipAddress: '172.16.100.133', type: 'Access Point', location: 'Main Building' },
    { name: 'AP 34 - RPOC', ipAddress: '172.16.100.134', type: 'Access Point', location: 'Main Building' },
    { name: 'AP 35 - Lobby 1st Floor', ipAddress: '172.16.100.135', type: 'Access Point', location: 'Main Building' },
    { name: 'AP 36 - Chief of Staff', ipAddress: '172.16.100.136', type: 'Access Point', location: 'Main Building' },
    { name: 'AP 37 - Conference Room', ipAddress: '172.16.100.137', type: 'Access Point', location: 'Main Building' },
    { name: 'AP 38 - Conf 2nd Floor', ipAddress: '172.16.100.138', type: 'Access Point', location: 'Main Building' },
    { name: 'AP 39 - Gov Office', ipAddress: '172.16.100.139', type: 'Access Point', location: 'Main Building' },
    { name: 'AP 40 - Lobby 2nd Floor', ipAddress: '172.16.100.140', type: 'Access Point', location: 'Main Building' },
    { name: 'AP 32 - KAMARANAN PROCUREMENT', ipAddress: '172.16.100.132_MB', type: 'Access Point', location: 'Main Building' },

    // PPDO Access Points + Controllers (7)
    { name: 'PPDO AP Ctrl 2', ipAddress: '172.16.100.151', type: 'Controller', location: 'PPDO' },
    { name: 'PPDO AP Ctrl 1', ipAddress: '172.16.100.200', type: 'Controller', location: 'PPDO' },
    { name: 'PPDO AP1', ipAddress: '172.16.100.152', type: 'Access Point', location: 'PPDO' },
    { name: 'PPDO AP2', ipAddress: '172.16.100.153', type: 'Access Point', location: 'PPDO' },
    { name: 'PPDO AP3', ipAddress: '172.16.100.154', type: 'Access Point', location: 'PPDO' },
    { name: 'PPDO AP4', ipAddress: '172.16.100.155', type: 'Access Point', location: 'PPDO' },
    { name: 'PPDO AP9', ipAddress: '172.16.100.213', type: 'Access Point', location: 'PPDO' },
  ];

  console.log(`Seeding ${devices.length} devices...`);

  for (const device of devices) {
    try {
      await prisma.device.create({ data: device });
      console.log(`✔ ${device.name} (${device.ipAddress})`);
    } catch (err) {
      console.error(`✘ Error seeding ${device.name}: ${err.message}`);
    }
  }

  // Create Buildings
  const buildingNames = [...new Set(devices.map(d => d.location))].filter(l => l !== 'External');
  console.log(`Creating ${buildingNames.length} buildings...`);
  
  for (const bName of buildingNames) {
    const building = await prisma.building.create({
      data: { name: bName, location: bName === 'Server Room' ? 'Data Center' : 'Capitol Compound' }
    });
    
    // Add equipment
    const bDevices = devices.filter(d => d.location === bName);
    for (const dev of bDevices) {
      await prisma.buildingEquipment.create({
        data: {
          buildingId: building.id,
          name: dev.name,
          type: dev.type,
          ipAddress: dev.ipAddress,
          status: 'unknown'
        }
      });
    }
  }

  console.log(`\n✅ Successfully seeded ${devices.length} devices and ${buildingNames.length} buildings!`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
