/**
 * 系统功能测试脚本
 * 测试数据库连接、API端点和基本功能
 */

const mongoose = require('mongoose');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/charging_station';

async function testSystem() {
  console.log('🧪 开始系统功能测试...\n');

  try {
    // 1. 测试数据库连接
    console.log('1️⃣ 测试数据库连接...');
    await mongoose.connect(MONGODB_URI);
    console.log('   ✅ 数据库连接成功\n');

    // 2. 测试数据查询
    console.log('2️⃣ 测试数据查询...');
    
const User = require('../models/User');
const Device = require('../models/Device');
const Dispatch = require('../models/Dispatch');
const Order = require('../models/Order');

    // 测试用户查询
    const users = await User.find().select('-password');
    console.log(`   ✅ 用户查询成功: ${users.length} 个用户`);
    
    // 测试设备查询
    const devices = await Device.find();
    console.log(`   ✅ 设备查询成功: ${devices.length} 个设备`);
    
    // 按类型统计
    const deviceStats = await Device.aggregate([
      { $group: { _id: '$type', count: { $sum: 1 } } }
    ]);
    console.log('   设备类型分布:');
    deviceStats.forEach(stat => {
      const typeName = {
        'mobile_robot': '移动机器人',
        'home_storage': '家庭储能',
        'commercial_storage': '工商业储能',
        'fixed_station': '固定充电桩'
      }[stat._id] || stat._id;
      console.log(`     - ${typeName}: ${stat.count}`);
    });

    // 测试调度查询
    const dispatches = await Dispatch.find();
    console.log(`   ✅ 调度查询成功: ${dispatches.length} 个任务\n`);

    // 3. 测试API端点
    console.log('3️⃣ 测试API端点...');
    const testEndpoints = [
      { name: '基础API', path: 'http://localhost:5000/' },
      { name: '测试充电桩API', path: 'http://localhost:5000/api/test/chargers' }
    ];

    for (const endpoint of testEndpoints) {
      try {
        const http = require('http');
        const url = new URL(endpoint.path);
        
        await new Promise((resolve, reject) => {
          const req = http.get(url, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
              if (res.statusCode === 200) {
                console.log(`   ✅ ${endpoint.name}: ${res.statusCode}`);
                resolve();
              } else {
                console.log(`   ⚠️  ${endpoint.name}: ${res.statusCode}`);
                resolve();
              }
            });
          });
          
          req.on('error', (err) => {
            console.log(`   ❌ ${endpoint.name}: ${err.message}`);
            resolve();
          });
          
          req.setTimeout(3000, () => {
            req.destroy();
            console.log(`   ⏰ ${endpoint.name}: 超时`);
            resolve();
          });
        });
      } catch (err) {
        console.log(`   ❌ ${endpoint.name}: ${err.message}`);
      }
    }

    // 4. 系统状态总结
    console.log('\n📊 系统状态总结');
    console.log('═══════════════════════════════════════');
    console.log(`数据库: ✅ 已连接 (${MONGODB_URI})`);
    console.log(`用户数量: ${users.length}`);
    console.log(`设备数量: ${devices.length}`);
    console.log(`调度任务: ${dispatches.length}`);
    console.log('═══════════════════════════════════════\n');

    // 5. 推荐测试步骤
    console.log('🎯 推荐测试步骤:');
    console.log('   1. 访问 http://localhost:3000');
    console.log('   2. 点击"演示模式"进入仪表板');
    console.log('   3. 访问设备管理页面查看真实数据');
    console.log('   4. 访问调度管理页面查看任务');
    console.log('   5. 使用 admin/123456 登录管理后台\n');

    console.log('🎉 系统测试完成！');

  } catch (error) {
    console.error('❌ 系统测试失败:', error.message);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
    console.log('\n👋 数据库连接已关闭');
  }
}

testSystem();