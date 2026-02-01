/**
 * 调度数据初始化脚本
 * 生成测试调度任务数据
 */

const mongoose = require('mongoose');
require('dotenv').config();
const Dispatch = require('../models/Dispatch');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/charging_station';

const CITIES = {
  beijing: { name: '北京', districts: ['朝阳区', '海淀区', '东城区', '西城区', '丰台区', '通州区'] },
  shanghai: { name: '上海', districts: ['浦东新区', '黄浦区', '徐汇区', '长宁区', '静安区', '普陀区'] },
  dalian: { name: '大连', districts: ['中山区', '西岗区', '沙河口区', '甘井子区', '旅顺口区', '金州区'] },
  shenyang: { name: '沈阳', districts: ['沈河区', '和平区', '大东区', '皇姑区', '铁西区', '浑南区'] },
  chengdu: { name: '成都', districts: ['锦江区', '青羊区', '金牛区', '武侯区', '成华区', '龙泉驿区'] },
  guangzhou: { name: '广州', districts: ['天河区', '越秀区', '海珠区', '荔湾区', '白云区', '黄埔区'] },
  shenzhen: { name: '深圳', districts: ['福田区', '罗湖区', '南山区', '盐田区', '宝安区', '龙岗区'] },
  chongqing: { name: '重庆', districts: ['渝中区', '江北区', '渝北区', '沙坪坝区', '九龙坡区', '南岸区'] }
};

const USER_NAMES = ['张三', '李四', '王五', '赵六', '钱七', '孙八', '周九', '吴十', '郑十一', '林十二'];
const VEHICLE_TYPES = ['特斯拉 Model 3', '蔚来 ES6', '小鹏 P7', '比亚迪 汉', '理想 ONE', '大众 ID.4', '宝马 iX3', '奔驰 EQC'];
const STATUSES = ['pending', 'assigned', 'in_progress', 'completed', 'completed', 'completed', 'completed'];
const PRIORITIES = ['low', 'normal', 'normal', 'high', 'urgent'];

const PHASES = ['dispatching', 'moving_to_pickup', 'pickup', 'moving_to_destination', 'charging', 'returning', 'completed'];

async function seedDispatches() {
  try {
    console.log('🔄 连接数据库...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ 连接成功\n');

    console.log('🗑️ 清空旧调度数据...');
    await Dispatch.deleteMany({});
    console.log('   ✅ 旧数据已清除\n');

    console.log('📦 创建调度任务数据...');
    
    const cities = Object.keys(CITIES);
    const dispatches = [];
    const now = new Date();

    for (let i = 1; i <= 30; i++) {
      const cityKey = cities[Math.floor(Math.random() * cities.length)];
      const city = CITIES[cityKey];
      const district = city.districts[Math.floor(Math.random() * city.districts.length)];
      const status = STATUSES[Math.floor(Math.random() * STATUSES.length)];
      const priority = PRIORITIES[Math.floor(Math.random() * PRIORITIES.length)];
      const userName = USER_NAMES[Math.floor(Math.random() * USER_NAMES.length)];
      const vehicleType = VEHICLE_TYPES[Math.floor(Math.random() * VEHICLE_TYPES.length)];
      
      const requestedAt = new Date(now.getTime() - Math.random() * 86400000);
      const progress = status === 'completed' ? 100 : (status === 'pending' ? 5 : Math.floor(Math.random() * 80) + 10);
      const estimatedDuration = Math.floor(Math.random() * 45) + 20;
      const actualDuration = status === 'completed' ? Math.floor(Math.random() * 45) + 20 : null;
      
      const currentLevel = Math.floor(Math.random() * 30) + 5;
      const targetLevel = Math.floor(Math.random() * 30) + 70;
      const requiredEnergy = Math.floor(Math.random() * 50) + 20;
      const estimatedCost = (Math.random() * 80 + 30).toFixed(2);
      const actualCost = status === 'completed' ? (Math.random() * 80 + 30).toFixed(2) : null;
      const actualEnergy = status === 'completed' ? Math.floor(Math.random() * 50) + 20 : null;

      const pickupAddress = `${city.name}市${district}取车点`;
      const destAddress = `${city.name}市${district}充电点`;

      const dispatch = new Dispatch({
        taskId: `TASK_${String(i).padStart(3, '0')}`,
        type: 'charging_request',
        status: status,
        priority: priority,
        user: {
          userId: new mongoose.Types.ObjectId(),
          name: userName,
          contact: `138****${String(Math.floor(Math.random() * 9000) + 1000)}`
        },
        device: {
          deviceId: new mongoose.Types.ObjectId(),
          name: `移动充电机器人 #${String(Math.floor(Math.random() * 100)).padStart(3, '0')}`,
          type: 'mobile_robot',
          currentLocation: pickupAddress,
          battery: Math.floor(Math.random() * 40) + 60
        },
        locations: {
          pickup: {
            address: pickupAddress,
            coordinates: [116.3 + Math.random() * 0.1, 39.9 + Math.random() * 0.1]
          },
          destination: {
            address: destAddress,
            coordinates: [116.3 + Math.random() * 0.1, 39.9 + Math.random() * 0.1]
          }
        },
        schedule: {
          requestedAt: requestedAt,
          estimatedDuration: estimatedDuration,
          startedAt: status !== 'pending' ? new Date(requestedAt.getTime() + Math.random() * 600000) : null,
          completedAt: status === 'completed' ? new Date(requestedAt.getTime() + (actualDuration || estimatedDuration) * 60000) : null,
          actualDuration: actualDuration
        },
        charging: {
          vehicleType: vehicleType,
          currentLevel: currentLevel,
          targetLevel: targetLevel,
          requiredEnergy: requiredEnergy,
          estimatedCost: parseFloat(estimatedCost),
          actualEnergy: actualEnergy,
          actualCost: actualCost ? parseFloat(actualCost) : null
        },
        tracking: {
          progress: progress,
          currentPhase: status === 'completed' ? 'completed' : (status === 'pending' ? 'dispatching' : PHASES[Math.floor(Math.random() * PHASES.length)]),
          lastUpdate: new Date(),
          estimatedRemaining: status === 'completed' ? 0 : Math.floor(Math.random() * 45) + 5
        },
        billing: {
          estimatedCost: parseFloat(estimatedCost),
          totalFee: actualCost ? parseFloat(actualCost) : parseFloat(estimatedCost),
          currency: 'CNY',
          paymentStatus: status === 'completed' ? 'paid' : 'pending'
        },
        metadata: {
          source: ['app', 'web', 'auto'][Math.floor(Math.random() * 3)]
        }
      });

      dispatches.push(dispatch);
    }

    await Dispatch.insertMany(dispatches);
    console.log(`   ✅ 创建了 30 个调度任务\n`);

    const total = await Dispatch.countDocuments();
    const statusCounts = await Dispatch.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🎉 调度数据初始化完成！');
    console.log(`📊 总调度任务数: ${total}`);
    console.log('\n📍 状态分布:');
    statusCounts.forEach(s => {
      const labels = { pending: '等待中', assigned: '已分配', in_progress: '进行中', completed: '已完成', failed: '失败' };
      console.log(`   ${labels[s._id] || s._id}: ${s.count}`);
    });
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  } catch (error) {
    console.error('❌ 错误:', error.message);
  } finally {
    await mongoose.connection.close();
    console.log('👋 数据库连接已关闭');
  }
}

seedDispatches();
