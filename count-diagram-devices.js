const fs = require('fs');
const content = fs.readFileSync('frontend/src/pages/NetworkDiagram.jsx', 'utf-8');

// Extract DEFAULT_IDF
const idfMatch = content.match(/const DEFAULT_IDF = \[([\s\S]*?)\];/);
const idfData = idfMatch ? idfMatch[1].match(/\{ ip:.*?\}/g) : [];

// Extract DEFAULT_VLAN_DEPT
const vlanMatch = content.match(/const DEFAULT_VLAN_DEPT = \[([\s\S]*?)\];/);
const vlanData = vlanMatch ? vlanMatch[1].match(/\{ ip:.*?\}/g) : [];

// Extract DEFAULT_AP_COLUMNS
const apMatch = content.match(/const DEFAULT_AP_COLUMNS = \[([\s\S]*?)\];/);
const apData = apMatch ? apMatch[1].match(/\{ ip:.*?\}/g) : [];

// Extract ispData from function
const ispMatch = content.match(/const ispData = \[([\s\S]*?)\];/);
const ispData = ispMatch ? ispMatch[1].match(/\{ ip:.*?\}/g) : [];

// Extract vlanData from function (different from DEFAULT_VLAN_DEPT)
const vlanFuncMatch = content.match(/const vlanData = \[([\s\S]*?)\];/);
const vlanFuncData = vlanFuncMatch ? vlanFuncMatch[1].match(/\{ ip:.*?\}/g) : [];

console.log('=== NETWORK DIAGRAM DETAILED DEVICE COUNT ===\n');
console.log('IDF Access Switches (DEFAULT_IDF): ' + idfData.length);
console.log('Department VLANs (DEFAULT_VLAN_DEPT): ' + vlanData.length);
console.log('Access Points per Column (DEFAULT_AP_COLUMNS): ' + apData.length);
console.log('ISP Connections (ispData): ' + ispData.length);
console.log('Infrastructure VLANs (vlanData in render): ' + vlanFuncData.length);
console.log('\nCore Switch: 1');
console.log('Firewall (FIREWALL/SOPHOS): 1');
console.log('IP PBX: 1');

const total = idfData.length + vlanData.length + apData.length + ispData.length + vlanFuncData.length + 3;

console.log('\n=== TOTAL UNIQUE DEVICES IN DIAGRAM: ' + total + ' ===\n');

// Show breakdown by type
console.log('Breakdown by Type:');
console.log('- Switches (Core + Access IDF): ' + (1 + idfData.length));
console.log('- VLANs (Infrastructure + Department): ' + (vlanData.length + vlanFuncData.length));
console.log('- Access Points: ' + apData.length);
console.log('- ISPs: ' + ispData.length);
console.log('- Firewall: 1');
console.log('- PBX/Router: 1');
console.log('------------------');
console.log('TOTAL: ' + total);
