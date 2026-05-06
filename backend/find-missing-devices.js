const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Devices from NetworkDiagram
const diagramDevices = {
  '124.6.177.154': { ip: '124.6.177.154', label: 'GLOBE', type: 'ISP' },
  '210.5.115.106': { ip: '210.5.115.106', label: 'PLDT', type: 'ISP' },
  '10.2.47.1': { ip: '10.2.47.1', label: 'DICT', type: 'ISP' },
  '172.16.30.1': { ip: '172.16.30.1', label: 'VIP_WIFI_VLAN', type: 'VLAN' },
  '172.16.32.1': { ip: '172.16.32.1', label: 'EMP_WIFI_VLAN', type: 'VLAN' },
  '172.16.40.1': { ip: '172.16.40.1', label: 'GUEST_WIFI_VLAN', type: 'VLAN' },
  '172.16.50.1': { ip: '172.16.50.1', label: 'SERVER_VLAN', type: 'VLAN' },
  '172.16.100.254': { ip: '172.16.100.254', label: 'FIREWALL/SOPHOS', type: 'Firewall' },
  '172.16.11.1': { ip: '172.16.11.1', label: 'IP PBX', type: 'Router' },
  '172.16.100.1': { ip: '172.16.100.1', label: 'CORE SWITCH', type: 'Switch' },
  '172.16.100.2': { ip: '172.16.100.2', label: 'TFLC ACCESS SWITCH', type: 'Switch' },
  '172.16.100.3': { ip: '172.16.100.3', label: 'ENG ACCESS SWITCH', type: 'Switch' },
  '172.16.100.4': { ip: '172.16.100.4', label: 'PA/PSWDO ACCESS SWITCH', type: 'Switch' },
  '172.16.100.5': { ip: '172.16.100.5', label: 'FINANCE ACCESS SWITCH', type: 'Switch' },
  '172.16.100.6': { ip: '172.16.100.6', label: 'GUEST HOUSE ACCESS SW', type: 'Switch' },
  '172.16.100.7': { ip: '172.16.100.7', label: 'KAMARANAN ACCESS SW', type: 'Switch' },
  '172.16.100.8': { ip: '172.16.100.8', label: 'HR ACCESS SWITCH', type: 'Switch' },
  '172.16.100.9': { ip: '172.16.100.9', label: 'CLINIC ACCESS SWITCH', type: 'Switch' },
  '172.16.100.10': { ip: '172.16.100.10', label: 'SP ACCESS SWITCH', type: 'Switch' },
  '172.16.100.11': { ip: '172.16.100.11', label: 'GSO ACCESS SWITCH', type: 'Switch' },
  '172.16.100.12': { ip: '172.16.100.12', label: 'MAIN BLD ACCESS SWITCH', type: 'Switch' },
  '172.16.100.14': { ip: '172.16.100.14', label: 'PGC MAIN ACCESS SWITCH', type: 'Switch' },
  '172.16.12.1': { ip: '172.16.12.1', label: 'TFLC_VLAN', type: 'VLAN' },
  '172.16.10.1': { ip: '172.16.10.1', label: 'ENG_VLAN', type: 'VLAN' },
  '172.16.13.1': { ip: '172.16.13.1', label: 'PA/PSWDO_VLAN', type: 'VLAN' },
  '172.16.14.1': { ip: '172.16.14.1', label: 'FINANCE_VLAN', type: 'VLAN' },
  '172.16.15.1': { ip: '172.16.15.1', label: 'GUEST_HOUSE_VLAN', type: 'VLAN' },
  '172.16.16.1': { ip: '172.16.16.1', label: 'KAMARANAN_VLAN', type: 'VLAN' },
  '172.16.17.1': { ip: '172.16.17.1', label: 'HR_VLAN', type: 'VLAN' },
  '172.16.18.1': { ip: '172.16.18.1', label: 'CLINIC_VLAN', type: 'VLAN' },
  '172.16.19.1': { ip: '172.16.19.1', label: 'SP_VLAN', type: 'VLAN' },
  '172.16.20.1': { ip: '172.16.20.1', label: 'GSO_VLAN', type: 'VLAN' },
  '172.16.21.1': { ip: '172.16.21.1', label: 'MAINBLDG_VLAN', type: 'VLAN' },
  '172.16.30.127': { ip: '172.16.30.127', label: 'PGC_VLAN', type: 'VLAN' },
  '172.16.100.119': { ip: '172.16.100.119', label: 'AP 19 - TFLC GF', type: 'Access Point' },
  '172.16.100.120': { ip: '172.16.100.120', label: 'AP 20 - TFLC 2F', type: 'Access Point' },
  '172.16.100.104': { ip: '172.16.100.104', label: 'AP 4 - ENG GF', type: 'Access Point' },
  '172.16.100.105': { ip: '172.16.100.105', label: 'AP 5 - ENG 2F', type: 'Access Point' },
  '172.16.100.106': { ip: '172.16.100.106', label: 'AP 6 - ENG 2F', type: 'Access Point' },
  '172.16.10.100': { ip: '172.16.10.100', label: 'PHO ANTENNA', type: 'Access Point' },
  '172.16.10.45': { ip: '172.16.10.45', label: 'GASAT ANTENNA', type: 'Access Point' },
  '172.16.100.107': { ip: '172.16.100.107', label: 'AP 7 - PSWDO GF', type: 'Access Point' },
  '172.16.100.108': { ip: '172.16.100.108', label: 'AP 8 - FINANCE GF', type: 'Access Point' },
  '172.16.100.109': { ip: '172.16.100.109', label: 'AP 9 - FINANCE GF', type: 'Access Point' },
  '172.16.100.110': { ip: '172.16.100.110', label: 'AP 10 - FINANCE 2F', type: 'Access Point' },
  '172.16.100.111': { ip: '172.16.100.111', label: 'AP 11 - FINANCE 2F', type: 'Access Point' },
  '172.16.100.112': { ip: '172.16.100.112', label: 'AP 12 - GUEST GF', type: 'Access Point' },
  '172.16.100.113': { ip: '172.16.100.113', label: 'AP 13 - GUEST GF', type: 'Access Point' },
  '172.16.100.114': { ip: '172.16.100.114', label: 'AP 14 - GUEST GF', type: 'Access Point' },
  '172.16.16.19': { ip: '172.16.16.19', label: 'PPDO Satellite', type: 'Access Point' },
  '172.16.100.128': { ip: '172.16.100.128', label: 'AP 28 - KAM 1F', type: 'Access Point' },
  '172.16.100.132': { ip: '172.16.100.132', label: 'AP 32 - KAM 2F', type: 'Access Point' },
  '172.16.100.115': { ip: '172.16.100.115', label: 'AP 15 - HR GF', type: 'Access Point' },
  '172.16.100.116': { ip: '172.16.100.116', label: 'AP 16 - HR 2F', type: 'Access Point' },
  '172.16.100.117': { ip: '172.16.100.117', label: 'AP 17 - HR 2F', type: 'Access Point' },
  '172.16.100.118': { ip: '172.16.100.118', label: 'AP 18 - HR 2F', type: 'Access Point' },
  '172.16.100.101': { ip: '172.16.100.101', label: 'AP 1 - CLINIC', type: 'Access Point' },
  '172.16.100.102': { ip: '172.16.100.102', label: 'AP 2 - CLINIC', type: 'Access Point' },
  '172.16.100.103': { ip: '172.16.100.103', label: 'AP 3 - CLINIC', type: 'Access Point' },
  '172.16.100.121': { ip: '172.16.100.121', label: 'AP 21 - SP GF', type: 'Access Point' },
  '172.16.100.122': { ip: '172.16.100.122', label: 'AP 22 - SP GF', type: 'Access Point' },
  '172.16.100.23': { ip: '172.16.100.23', label: 'AP 23 - SP GF', type: 'Access Point' },
  '172.16.100.124': { ip: '172.16.100.124', label: 'AP 24 - GSO GF', type: 'Access Point' },
  '172.16.100.125': { ip: '172.16.100.125', label: 'AP 25 - GSO GF', type: 'Access Point' },
  '172.16.100.126': { ip: '172.16.100.126', label: 'AP 26 - GSO GF', type: 'Access Point' },
  '172.16.100.131': { ip: '172.16.100.131', label: 'AP 31 - INFO SYS', type: 'Access Point' },
  '172.16.100.127': { ip: '172.16.100.127', label: 'AP 27 - Conf Room', type: 'Access Point' },
  '172.16.100.88': { ip: '172.16.100.88', label: 'AP 28 - KAMAROV', type: 'Access Point' },
  '172.16.100.129': { ip: '172.16.100.129', label: 'AP 29 - PROV ADMIN', type: 'Access Point' },
  '172.16.100.130': { ip: '172.16.100.130', label: 'AP 30 - INT AUDIT', type: 'Access Point' },
  '172.16.100.133': { ip: '172.16.100.133', label: 'AP 33 - ATTY CHARO', type: 'Access Point' },
  '172.16.100.134': { ip: '172.16.100.134', label: 'AP 34 - RPOC', type: 'Access Point' },
  '172.16.100.135': { ip: '172.16.100.135', label: 'AP 35 - Lobby 1F', type: 'Access Point' },
  '172.16.100.136': { ip: '172.16.100.136', label: 'AP 36 - Chief Staff', type: 'Access Point' },
  '172.16.100.137': { ip: '172.16.100.137', label: 'AP 37 - Conf Room', type: 'Access Point' },
  '172.16.100.138': { ip: '172.16.100.138', label: 'AP 38 - Conf 2F', type: 'Access Point' },
  '172.16.100.139': { ip: '172.16.100.139', label: 'AP 39 - Gov Office', type: 'Access Point' },
  '172.16.100.140': { ip: '172.16.100.140', label: 'AP 40 - Lobby 2F', type: 'Access Point' },
  '172.16.100.132_MB': { ip: '172.16.100.132_MB', label: 'AP 32 - PROCUREMENT', type: 'Access Point' },
  '172.16.100.151': { ip: '172.16.100.151', label: 'PPDO AP Ctrl 2', type: 'Access Point' },
  '172.16.100.200': { ip: '172.16.100.200', label: 'PPDO AP Ctrl 1', type: 'Access Point' },
  '172.16.100.152': { ip: '172.16.100.152', label: 'PPDO AP1', type: 'Access Point' },
  '172.16.100.153': { ip: '172.16.100.153', label: 'PPDO AP2', type: 'Access Point' },
  '172.16.100.154': { ip: '172.16.100.154', label: 'PPDO AP3', type: 'Access Point' },
  '172.16.100.155': { ip: '172.16.100.155', label: 'PPDO AP4', type: 'Access Point' },
  '172.16.100.213': { ip: '172.16.100.213', label: 'PPDO AP9', type: 'Access Point' },
};

(async () => {
  try {
    const existingDevices = await prisma.device.findMany({ select: { ipAddress: true } });
    const existingIps = new Set(existingDevices.map(d => d.ipAddress));
    
    const missing = [];
    for (const [ip, device] of Object.entries(diagramDevices)) {
      if (!existingIps.has(ip)) {
        missing.push(device);
      }
    }
    
    console.log('Missing devices from Devices page: ' + missing.length);
    missing.forEach(d => console.log('  ' + d.ip + ' (' + d.type + ') - ' + d.label));
    
    if (missing.length === 0) {
      console.log('\nAll diagram devices are already in the database!');
    }
    
    await prisma.$disconnect();
  } catch (e) {
    console.error('Error:', e.message);
    process.exit(1);
  }
})();
