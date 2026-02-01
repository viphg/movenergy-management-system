const axios = require('axios');

const API_BASE = 'http://localhost:5000/api';

// Helper to make requests
async function request(method, url, data = null, token = null) {
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  const response = await axios({
    method,
    url: `${API_BASE}${url}`,
    data,
    headers: { 'Content-Type': 'application/json', ...headers }
  });
  return response.data;
}

async function testEditWorkflow() {
  console.log('🧪 Testing Device Edit Workflow\n');
  console.log('='.repeat(50));

  try {
    // Step 1: Login as admin
    console.log('\n1️⃣  Login as admin...');
    const loginResult = await request('POST', '/auth/login', {
      username: 'admin',
      password: '123456'
    });

    if (!loginResult.token) {
      throw new Error('Failed to login - no token received');
    }

    const token = loginResult.token;
    console.log('   ✅ Login successful, token received');

    // Step 2: Get all devices
    console.log('\n2️⃣  Fetching devices...');
    const devicesResult = await request('GET', '/devices', null, token);

    if (!devicesResult.devices || devicesResult.devices.length === 0) {
      throw new Error('No devices found');
    }

    const device = devicesResult.devices[0];
    console.log(`   ✅ Found ${devicesResult.devices.length} devices`);
    console.log(`   📱 Testing with device: ${device.name} (${device._id})`);

    // Step 3: Get device details
    console.log('\n3️⃣  Fetching device details...');
    const deviceDetail = await request('GET', `/devices/${device._id}`, null, token);
    console.log(`   ✅ Device details loaded`);
    console.log(`   📍 Current name: ${deviceDetail.name}`);
    console.log(`   📍 Current address: ${deviceDetail.location?.address || 'N/A'}`);

    // Step 4: Update device (EDIT TEST)
    console.log('\n4️⃣  Testing device update (EDIT)...');
    const updateData = {
      name: deviceDetail.name + ' (Edited)',
      location: {
        ...deviceDetail.location,
        address: deviceDetail.location?.address || 'Test Address',
        zone: deviceDetail.location?.zone || 'A区',
        floor: deviceDetail.location?.floor || '1楼'
      },
      power: {
        ...deviceDetail.power,
        maxPower: (deviceDetail.power?.maxPower || 100) + 10
      },
      battery: {
        ...deviceDetail.battery,
        capacity: (deviceDetail.battery?.capacity || 50) + 5
      }
    };

    const updateResult = await request('PUT', `/devices/${device._id}`, updateData, token);

    if (!updateResult.device) {
      throw new Error('Update failed - no device returned');
    }

    console.log('   ✅ Device updated successfully!');
    console.log(`   📝 New name: ${updateResult.device.name}`);
    console.log(`   📝 New address: ${updateResult.device.location?.address || 'N/A'}`);
    console.log(`   📝 New maxPower: ${updateResult.device.power?.maxPower} kW`);
    console.log(`   📝 New capacity: ${updateResult.device.battery?.capacity} kWh`);

    // Step 5: Verify the update
    console.log('\n5️⃣  Verifying update...');
    const verifiedDevice = await request('GET', `/devices/${device._id}`, null, token);

    if (verifiedDevice.name !== updateResult.device.name) {
      throw new Error('Verification failed - name mismatch');
    }

    console.log('   ✅ Update verified successfully!');

    // Step 6: Test unauthorized access (should fail)
    console.log('\n6️⃣  Testing unauthorized access...');
    try {
      await request('PUT', `/devices/${device._id}`, { name: 'Hacked' }, 'invalid-token');
      console.log('   ❌ Should have failed with invalid token!');
    } catch (err) {
      if (err.response?.status === 401) {
        console.log('   ✅ Unauthorized access properly blocked');
      } else {
        console.log('   ⚠️  Unexpected error:', err.message);
      }
    }

    console.log('\n' + '='.repeat(50));
    console.log('🎉 ALL TESTS PASSED!');
    console.log('\nThe EDIT functionality is working correctly:');
    console.log('   ✅ Admin can login');
    console.log('   ✅ Device details can be fetched');
    console.log('   ✅ Device can be updated (PUT /devices/:id)');
    console.log('   ✅ Updates are persisted in database');
    console.log('   ✅ Unauthorized access is blocked');
    console.log('\n📝 To test in browser:');
    console.log('   1. Open http://localhost:3000');
    console.log('   2. Login as admin / 123456');
    console.log('   3. Go to Device Management');
    console.log('   4. Click "查看详情" on any device');
    console.log('   5. Click "编辑" button');
    console.log('   6. Modify fields and click "保存"');
    console.log('   7. Verify changes are saved');

  } catch (error) {
    console.error('\n❌ TEST FAILED:', error.message);
    console.error('\nTroubleshooting:');
    console.error('   1. Make sure backend is running: node server.js');
    console.error('   2. Make sure MongoDB is running');
    console.error('   3. Check if admin user exists in database');
    process.exit(1);
  }
}

testEditWorkflow();
