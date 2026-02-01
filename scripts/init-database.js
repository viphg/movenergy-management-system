/**
 * 数据库初始化脚本
 * 创建示例数据用于测试和开发
 */

const mongoose = require('mongoose');
require('dotenv').config();
const bcrypt = require('bcryptjs');

// 引入数据模型
const User = require('../models/User');
const Device = require('../models/Device');
const Dispatch = require('../models/Dispatch');
const Order = require('../models/Order');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/charging_station';

async function initializeDatabase() {
  try {
    console.log('🔄 正在连接数据库...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ 数据库连接成功\n');

    // 确认是否清空现有数据
    const collections = await mongoose.connection.db.collections();
    console.log(`📊 发现 ${collections.length} 个数据集合\n`);

    // 创建示例用户
    console.log('👤 创建示例用户...');
    const users = await createSampleUsers();
    console.log(`✅ 创建了 ${users.length} 个用户\n`);

    // 创建示例设备
    console.log('🤖 创建示例设备...');
    const devices = await createSampleDevices();
    console.log(`✅ 创建了 ${devices.length} 个设备\n`);

    // 创建示例调度
    console.log('🚗 创建示例调度...');
    const dispatches = await createSampleDispatches(users, devices);
    console.log(`✅ 创建了 ${dispatches.length} 个调度任务\n`);

    // 创建示例订单
    console.log('💰 创建示例订单...');
    const orders = await createSampleOrders(users, devices);
    console.log(`✅ 创建了 ${orders.length} 个订单\n`);

    console.log('🎉 数据库初始化完成！');
    console.log('\n📋 登录账户信息：');
    console.log('   管理员: admin / 123456');
    console.log('   普通用户: user / 123456');
    console.log('   测试用户: test / 123456\n');

    // 打印统计信息
    await printStatistics();

  } catch (error) {
    console.error('❌ 数据库初始化失败:', error);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
    console.log('\n👋 数据库连接已关闭');
  }
}

async function createSampleUsers() {
  // 使用正确的bcrypt加密密码
  const hashedPassword = await bcrypt.hash('123456', 12);
  
  const users = [
    {
      username: 'admin',
      email: 'admin@charging-system.com',
      password: hashedPassword,
      role: 'admin',
      phone: '13800000001',
      membership: {
        level: 'diamond',
        points: 50000,
        totalCharging: 1500.5,
        totalOrders: 256
      },
      balance: 10000,
      credit: 5000
    },
    {
      username: 'user',
      email: 'user@example.com',
      password: hashedPassword,
      role: 'user',
      phone: '13800000002',
      membership: {
        level: 'gold',
        points: 15000,
        totalCharging: 450.3,
        totalOrders: 89
      },
      balance: 500,
      credit: 1500
    },
    {
      username: 'test',
      email: 'test@example.com',
      password: hashedPassword,
      role: 'user',
      phone: '13800000003',
      membership: {
        level: 'silver',
        points: 5000,
        totalCharging: 120.8,
        totalOrders: 23
      },
      balance: 200,
      credit: 500
    }
  ];

  const createdUsers = [];
  for (const userData of users) {
    let user = await User.findOne({ username: userData.username });
    if (user) {
      console.log(`   用户 ${userData.username} 已存在（更新密码）`);
      user.password = userData.password;
      await user.save();
      createdUsers.push(user);
    } else {
      user = new User(userData);
      await user.save();
      console.log(`   创建用户: ${userData.username}`);
      createdUsers.push(user);
    }
  }
  return createdUsers;
}

async function createSampleDevices() {
  const createdDevices = [];
  const zones = ['A区', 'B区', 'C区', 'D区', 'E区', '居民区', '工业园区', '商业区', '办公区', '停车场'];
  const floors = ['1楼', '2楼', '3楼', '地下1层', '地下2层', '室外', '设备房'];
  const districts = ['朝阳区', '海淀区', '东城区', '西城区', '丰台区', '石景山区', '通州区', '大兴区'];
  
  // 1. 创建100个移动充电机器人
  console.log('   🤖 创建移动充电机器人 (100个)...');
  for (let i = 1; i <= 100; i++) {
    const status = ['available', 'busy', 'moving', 'charging', 'offline'][Math.floor(Math.random() * 5)];
    const deviceData = {
      deviceId: `ROBOT_${String(i).padStart(3, '0')}`,
      name: `移动充电机器人 #${String(i).padStart(3, '0')}`,
      type: 'mobile_robot',
      status: status,
      location: {
        type: 'Point',
        address: `${districts[Math.floor(Math.random() * districts.length)]}${zones[Math.floor(Math.random() * zones.length)]}停车场`,
        coordinates: [116.4 + Math.random() * 0.2, 39.8 + Math.random() * 0.2],
        zone: zones[Math.floor(Math.random() * zones.length)],
        floor: floors[Math.floor(Math.random() * floors.length)]
      },
      power: {
        current: status === 'charging' ? Math.random() * 50 : 0,
        maxPower: [50, 60, 70, 80][Math.floor(Math.random() * 4)],
        voltage: 380,
        current: Math.floor(Math.random() * 150),
        frequency: 50,
        powerFactor: 0.93 + Math.random() * 0.05
      },
      battery: {
        currentLevel: Math.floor(Math.random() * 100),
        capacity: [80, 100, 120, 150][Math.floor(Math.random() * 4)],
        temperature: 20 + Math.random() * 15,
        cycleCount: Math.floor(Math.random() * 200),
        health: 90 + Math.floor(Math.random() * 10)
      },
      robot: {
        speed: 3 + Math.random() * 4,
        range: 100 + Math.random() * 100,
        isMoving: status === 'moving',
        destination: status === 'moving' ? `${zones[Math.floor(Math.random() * zones.length)]}目的地-${Math.floor(Math.random() * 50)}` : null,
        path: [],
        lastPositionUpdate: new Date()
      },
      connectivity: {
        signalStrength: 70 + Math.floor(Math.random() * 30),
        protocol: ['4g', '5g', 'wifi'][Math.floor(Math.random() * 3)],
        lastHeartbeat: new Date()
      },
      maintenance: {
        firmwareVersion: '2.1.0',
        needsUpdate: Math.random() > 0.9,
        totalRuntime: Math.floor(Math.random() * 5000)
      },
      statistics: {
        totalSessions: Math.floor(Math.random() * 500),
        totalEnergy: Math.random() * 10000,
        totalRevenue: Math.random() * 15000
      }
    };
    
    let device = await Device.findOne({ deviceId: deviceData.deviceId });
    if (device) {
      Object.assign(device, deviceData);
      await device.save();
    } else {
      device = new Device(deviceData);
      await device.save();
    }
    createdDevices.push(device);
  }
  console.log('   ✅ 100个移动充电机器人创建完成');

  // 2. 创建260个家庭储能
  console.log('   🏠 创建家庭储能系统 (260个)...');
  const communities = [
    '阳光小区', '和谐家园', '幸福苑', '平安社区', '美好家园', 
    '绿城花园', '华府庄园', '龙湖小区', '万科公寓', '保利花园'
  ];
  for (let i = 1; i <= 260; i++) {
    const status = ['charging', 'discharging', 'available', 'offline'][Math.floor(Math.random() * 4)];
    const capacity = [5, 7, 10, 13.5, 15, 20][Math.floor(Math.random() * 6)];
    const deviceData = {
      deviceId: `HOME_${String(i).padStart(3, '0')}`,
      name: `家庭储能系统 #${String(i).padStart(3, '0')}`,
      type: 'home_storage',
      status: status,
      location: {
        type: 'Point',
        address: `${districts[Math.floor(Math.random() * districts.length)]}${communities[Math.floor(Math.random() * communities.length)]}地下车库`,
        coordinates: [116.2 + Math.random() * 0.3, 39.8 + Math.random() * 0.2],
        zone: '居民区',
        floor: '地下车库'
      },
      power: {
        current: status === 'charging' ? Math.random() * 5 : (status === 'discharging' ? -Math.random() * 3 : 0),
        maxPower: capacity * 0.5,
        voltage: 220,
        current: Math.floor(Math.random() * 30),
        frequency: 50,
        powerFactor: 0.95 + Math.random() * 0.04
      },
      battery: {
        currentLevel: Math.floor(Math.random() * 100),
        capacity: capacity,
        temperature: 20 + Math.random() * 10,
        cycleCount: Math.floor(Math.random() * 500),
        health: 85 + Math.floor(Math.random() * 15)
      },
      storage: {
        totalCapacity: capacity,
        usableCapacity: capacity * 0.95,
        chargeRate: capacity * 0.5,
        dischargeRate: capacity * 0.5,
        efficiency: 92 + Math.floor(Math.random() * 6),
        peakShavingEnabled: Math.random() > 0.2,
        backupEnabled: Math.random() > 0.5
      },
      connectivity: {
        signalStrength: 60 + Math.floor(Math.random() * 40),
        protocol: ['wifi', '4g', '5g'][Math.floor(Math.random() * 3)],
        lastHeartbeat: new Date()
      },
      maintenance: {
        firmwareVersion: ['1.4.0', '1.5.0', '1.6.0'][Math.floor(Math.random() * 3)],
        needsUpdate: Math.random() > 0.85,
        totalRuntime: Math.floor(Math.random() * 10000)
      },
      statistics: {
        totalSessions: Math.floor(Math.random() * 1000),
        totalEnergy: Math.random() * 20000,
        totalRevenue: Math.random() * 10000
      }
    };
    
    let device = await Device.findOne({ deviceId: deviceData.deviceId });
    if (device) {
      Object.assign(device, deviceData);
      await device.save();
    } else {
      device = new Device(deviceData);
      await device.save();
    }
    createdDevices.push(device);
  }
  console.log('   ✅ 260个家庭储能创建完成');

  // 3. 创建20个工商业储能
  console.log('   🏢 创建工商业储能系统 (20个)...');
  const industrialAreas = [
    '中关村科技园', '亦庄经济技术开发区', '丰台科技园', '昌平科技园',
    '顺义临空经济区', '通州商务园', '大兴生物医药基地', '石景山产业园'
  ];
  const buildings = ['A座', 'B座', 'C座', '主楼', '厂房', '研发楼', '仓库'];
  for (let i = 1; i <= 20; i++) {
    const status = ['charging', 'discharging', 'available'][Math.floor(Math.random() * 3)];
    const capacity = [500, 1000, 1500, 2000, 2500, 3000][Math.floor(Math.random() * 6)];
    const deviceData = {
      deviceId: `COMMERCIAL_${String(i).padStart(2, '0')}`,
      name: `工商业储能系统 #${String(i).padStart(2, '0')}`,
      type: 'commercial_storage',
      status: status,
      location: {
        type: 'Point',
        address: `${districts[Math.floor(Math.random() * districts.length)]}${industrialAreas[Math.floor(Math.random() * industrialAreas.length)]}${buildings[Math.floor(Math.random() * buildings.length)]}`,
        coordinates: [116.2 + Math.random() * 0.3, 39.8 + Math.random() * 0.2],
        zone: '工业园区',
        floor: '设备房'
      },
      power: {
        current: status === 'charging' ? Math.random() * 200 : (status === 'discharging' ? -Math.random() * 150 : 0),
        maxPower: capacity * 0.1,
        voltage: 380,
        current: Math.floor(Math.random() * 500),
        frequency: 50,
        powerFactor: 0.96 + Math.random() * 0.03
      },
      battery: {
        currentLevel: Math.floor(Math.random() * 100),
        capacity: capacity,
        temperature: 22 + Math.random() * 15,
        cycleCount: Math.floor(Math.random() * 300),
        health: 90 + Math.floor(Math.random() * 10)
      },
      storage: {
        totalCapacity: capacity,
        usableCapacity: capacity * 0.9,
        chargeRate: capacity * 0.05,
        dischargeRate: capacity * 0.05,
        efficiency: 94 + Math.floor(Math.random() * 4),
        peakShavingEnabled: true,
        backupEnabled: Math.random() > 0.3
      },
      connectivity: {
        signalStrength: 80 + Math.floor(Math.random() * 20),
        protocol: ['4g', '5g', 'wifi', 'lora'][Math.floor(Math.random() * 4)],
        lastHeartbeat: new Date()
      },
      maintenance: {
        firmwareVersion: ['3.0.0', '3.1.0', '3.2.0'][Math.floor(Math.random() * 3)],
        needsUpdate: Math.random() > 0.8,
        totalRuntime: Math.floor(Math.random() * 20000)
      },
      statistics: {
        totalSessions: Math.floor(Math.random() * 500),
        totalEnergy: Math.random() * 500000,
        totalRevenue: Math.random() * 250000
      }
    };
    
    let device = await Device.findOne({ deviceId: deviceData.deviceId });
    if (device) {
      Object.assign(device, deviceData);
      await device.save();
    } else {
      device = new Device(deviceData);
      await device.save();
    }
    createdDevices.push(device);
  }
  console.log('   ✅ 20个工商业储能创建完成');

  // 4. 创建30座固定充电站，每座10个充电桩
  console.log('   🔌 创建固定充电站 (30座 × 10桩 = 300个)...');
  const stationLocations = [
    '朝阳公园停车场', '三里屯商区', '国贸CBD', '中关村步行街',
    '王府井步行街', '西单大悦城', '蓝色港湾', '合生汇',
    '龙德广场', '五彩城', '凯德MALL', '荟聚购物中心'
  ];
  for (let station = 1; station <= 30; station++) {
    const stationName = stationLocations[station % stationLocations.length];
    const location = `${districts[Math.floor(Math.random() * districts.length)]}${stationName}${station}区`;
    
    for (let p = 1; p <= 10; p++) {
      const status = ['available', 'charging', 'offline', 'busy'][Math.floor(Math.random() * 4)];
      const powerOptions = [60, 120, 180, 240];
      const maxPower = powerOptions[Math.floor(Math.random() * powerOptions.length)];
      
      const deviceData = {
        deviceId: `STATION_${String(station).padStart(2, '0')}_P${String(p).padStart(2, '0')}`,
        name: `${stationName} #${station}-${p}号桩`,
        type: 'fixed_station',
        status: status,
        location: {
          type: 'Point',
          address: location,
          coordinates: [116.3 + Math.random() * 0.2, 39.9 + Math.random() * 0.15],
          zone: zones[Math.floor(Math.random() * zones.length)],
          floor: floors[Math.floor(Math.random() * floors.length)]
        },
        power: {
          current: status === 'charging' ? Math.random() * maxPower * 0.8 : 0,
          maxPower: maxPower,
          voltage: 380,
          current: status === 'charging' ? Math.floor(Math.random() * maxPower * 0.8) : 0,
          frequency: 50,
          powerFactor: 0.97 + Math.random() * 0.02
        },
        battery: {
          currentLevel: status === 'charging' ? Math.floor(Math.random() * 80) + 10 : 100,
          capacity: 0,
          temperature: 20 + Math.random() * 15,
          cycleCount: 0,
          health: 100
        },
        connectivity: {
          signalStrength: 85 + Math.floor(Math.random() * 15),
          protocol: ['wifi', '4g', '5g'][Math.floor(Math.random() * 3)],
          lastHeartbeat: new Date()
        },
        maintenance: {
          firmwareVersion: ['1.1.0', '1.2.0', '1.3.0'][Math.floor(Math.random() * 3)],
          needsUpdate: Math.random() > 0.9,
          totalRuntime: Math.floor(Math.random() * 15000)
        },
        statistics: {
          totalSessions: Math.floor(Math.random() * 2000),
          totalEnergy: Math.random() * 50000,
          totalRevenue: Math.random() * 75000
        }
      };
      
      let device = await Device.findOne({ deviceId: deviceData.deviceId });
      if (device) {
        Object.assign(device, deviceData);
        await device.save();
      } else {
        device = new Device(deviceData);
        await device.save();
      }
      createdDevices.push(device);
    }
  }
  console.log('   ✅ 300个固定充电桩创建完成');

  console.log(`\n📊 共创建 ${createdDevices.length} 个设备`);
  return createdDevices;
}

async function createSampleDispatches(users, devices) {
  const user = users[1]; // test user
  const robot = devices.find(d => d.deviceId === 'ROBOT_002');

  const dispatches = [
    {
      taskId: 'TASK_001',
      type: 'charging_request',
      status: 'in_progress',
      priority: 'normal',
      user: { userId: user._id, name: user.username, contact: user.phone },
      device: { deviceId: robot._id, name: robot.name, type: robot.type },
      locations: {
        pickup: { address: '北京市朝阳区科技园B区', coordinates: [116.4850, 39.9062] },
        destination: { address: '朝阳区某某停车场A-12', coordinates: [116.4900, 39.9120] }
      },
      charging: {
        vehicleType: '特斯拉 Model 3',
        batteryCapacity: 60,
        currentLevel: 15,
        targetLevel: 80,
        requiredEnergy: 45,
        powerRequirement: 22,
        estimatedCost: 68.5
      },
      tracking: { currentPhase: 'moving_to_destination', progress: 65, estimatedRemaining: 12 },
      schedule: { requestedAt: new Date(Date.now() - 30 * 60 * 1000), estimatedDuration: 45 },
      billing: { estimatedCost: 68.5, currency: 'CNY' }
    },
    {
      taskId: 'TASK_002',
      type: 'charging_request',
      status: 'pending',
      priority: 'high',
      user: { userId: user._id, name: user.username, contact: user.phone },
      device: { deviceId: null, name: null, type: 'mobile_robot' },
      locations: {
        pickup: { address: '北京市海淀区某某小区', coordinates: [116.3100, 39.9962] },
        destination: { address: '海淀区某某商业中心地下车库', coordinates: [116.3200, 40.0000] }
      },
      charging: {
        vehicleType: '蔚来 ES6',
        batteryCapacity: 84,
        currentLevel: 8,
        targetLevel: 90,
        requiredEnergy: 65,
        powerRequirement: 30,
        estimatedCost: 95.0
      },
      tracking: { currentPhase: 'dispatching', progress: 10, estimatedRemaining: 35 },
      schedule: { requestedAt: new Date(), estimatedDuration: 60 },
      billing: { estimatedCost: 95.0, currency: 'CNY' }
    }
  ];

  const createdDispatches = [];
  for (const dispatchData of dispatches) {
    let dispatch = await Dispatch.findOne({ taskId: dispatchData.taskId });
    if (dispatch) {
      console.log(`   调度任务 ${dispatchData.taskId} 已存在`);
      createdDispatches.push(dispatch);
    } else {
      dispatch = new Dispatch(dispatchData);
      await dispatch.save();
      console.log(`   创建调度: ${dispatchData.taskId}`);
      createdDispatches.push(dispatch);
    }
  }
  return createdDispatches;
}

async function createSampleOrders(users, devices) {
  const user = users[1];
  const orders = [];

  for (let i = 0; i < 5; i++) {
    const order = new Order({
      user: user._id,
      charger: devices[0]._id,
      startTime: new Date(Date.now() - (i + 1) * 24 * 60 * 60 * 1000),
      endTime: new Date(Date.now() - i * 24 * 60 * 60 * 1000),
      duration: 30 + Math.floor(Math.random() * 60),
      chargeAmount: 10 + Math.random() * 30,
      cost: (10 + Math.random() * 30) * 1.2,
      status: 'completed',
      paymentStatus: 'paid'
    });
    
    let existingOrder = await Order.findOne({ 
      user: user._id, 
      startTime: order.startTime 
    });
    
    if (!existingOrder) {
      await order.save();
      orders.push(order);
    }
  }

  return orders;
}

async function printStatistics() {
  console.log('\n📊 数据库统计信息：');
  console.log('────────────────────────────────────');
  
  const userCount = await User.countDocuments();
  console.log(`👥 用户数量: ${userCount}`);
  
  const deviceCount = await Device.countDocuments();
  console.log(`🤖 设备数量: ${deviceCount}`);
  
  const deviceStats = await Device.aggregate([
    { $group: { _id: '$type', count: { $sum: 1 } } }
  ]);
  console.log('   设备类型分布:');
  for (const stat of deviceStats) {
    const typeName = {
      'mobile_robot': '移动机器人',
      'home_storage': '家庭储能',
      'commercial_storage': '工商业储能',
      'fixed_station': '固定充电桩'
    }[stat._id] || stat._id;
    console.log(`     - ${typeName}: ${stat.count}`);
  }
  
  const dispatchCount = await Dispatch.countDocuments();
  console.log(`🚗 调度任务: ${dispatchCount}`);
  
  const orderCount = await Order.countDocuments();
  console.log(`💰 订单数量: ${orderCount}`);
  
  console.log('────────────────────────────────────\n');
}

// 如果直接运行此脚本
if (require.main === module) {
  initializeDatabase()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}

module.exports = { initializeDatabase, createSampleUsers, createSampleDevices }; 