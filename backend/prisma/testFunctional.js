const axios = require('axios');
require('dotenv').config();

const BASE_URL = 'http://localhost:5000/api';
let token = '';

async function testPages() {
  console.log('--- System Functionality Test ---');

  try {
    // 1. Login to get token
    console.log('\n[Auth] Testing Login...');
    const loginRes = await axios.post(`${BASE_URL}/auth/login`, {
      username: 'isu',
      password: 'isu' // Default from createAdmin.js
    });
    token = loginRes.data.token;
    const headers = { Authorization: `Bearer ${token}` };
    console.log('✔ Auth working.');

    // 2. Dashboard / Stats
    console.log('\n[Dashboard] Testing Device Status...');
    const devicesRes = await axios.get(`${BASE_URL}/devices`, { headers });
    const devices = devicesRes.data.data;
    console.log(`✔ Dashboard Data: Found ${devices.length} devices.`);
    
    // 3. Buildings Page
    console.log('\n[Buildings] Testing Building Inventory...');
    const buildingsRes = await axios.get(`${BASE_URL}/buildings`, { headers });
    console.log(`✔ Buildings Data: Found ${buildingsRes.data.data.length} buildings.`);

    // 4. Status Map / Diagram Data
    console.log('\n[Diagram] Testing Layout Retrieval...');
    const layoutRes = await axios.get(`${BASE_URL}/diagram/layout`, { headers });
    console.log(`✔ Diagram Data: ${layoutRes.data.success ? 'Layout found' : 'Layout missing'}.`);

    // 5. Reports / Logs
    console.log('\n[Reports] Testing Activity Logs...');
    const logsRes = await axios.get(`${BASE_URL}/logs`, { headers });
    console.log(`✔ Reports Data: Found ${logsRes.data.data.length} recent logs.`);

    // 6. Network Tools (Ping)
    console.log('\n[Tools] Testing Live Ping Tool (8.8.8.8)...');
    const pingRes = await axios.post(`${BASE_URL}/devices/tools/ping`, { ipAddress: '8.8.8.8' }, { headers });
    console.log(`✔ Ping Tool: ${pingRes.data.alive ? 'Online' : 'Offline'}`);

    // 7. Admin Console
    console.log('\n[Admin] Testing Command Path...');
    const pathRes = await axios.get(`${BASE_URL}/admin/path`, { headers });
    console.log(`✔ Admin Console: Initialized at ${pathRes.data.cwd}`);

    console.log('\n--- All Core Backend Components Are FUNCTIONAL ---');
  } catch (err) {
    console.error(`\n✘ Functionality Test FAILED: ${err.message}`);
    if (err.response) console.error('Response Data:', err.response.data);
  }
}

testPages();
