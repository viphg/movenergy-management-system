/**
 * 快速数据库初始化脚本
 * 生成大量测试数据 - 支持多城市分布
 */

const mongoose = require('mongoose');
require('dotenv').config();
const bcrypt = require('bcryptjs');

const User = require('../models/User');
const Device = require('../models/Device');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/charging_station';

// 城市坐标配置
const CITIES = {
  beijing: {
    name: '北京',
    center: [116.4074, 39.9042],
    districts: ['朝阳区', '海淀区', '东城区', '西城区', '丰台区', '石景山区', '通州区', '大兴区', '昌平区', '顺义区'],
    communities: ['阳光小区', '和谐家园', '幸福苑', '平安社区', '美好家园', '绿城花园', '华府庄园', '龙湖小区', '万科公寓', '保利花园'],
    industrialAreas: ['中关村科技园', '亦庄开发区', '丰台科技园', '昌平科技园', '顺义临空区', '通州商务园'],
    stationLocations: ['朝阳公园', '三里屯', '国贸CBD', '中关村', '王府井', '西单', '蓝色港湾', '合生汇', '鸟巢', '水立方'],
    zones: ['A区', 'B区', 'C区', 'D区', 'E区', '居民区', '工业园区', '商业区', '办公区', '停车场'],
    floors: ['1楼', '2楼', '3楼', '地下1层', '地下2层', '室外', '设备房']
  },
  shanghai: {
    name: '上海',
    center: [121.4737, 31.2304],
    districts: ['浦东新区', '黄浦区', '徐汇区', '长宁区', '静安区', '普陀区', '虹口区', '杨浦区', '宝山区', '闵行区'],
    communities: ['东方花园', '锦绣江南', '绿洲雅苑', '阳光城', '琥珀郡', '仁恒公寓', '世茂滨江', '汤臣一品', '翠湖天地', '华润外滩'],
    industrialAreas: ['张江高科技园', '金桥开发区', '漕河泾开发区', '临港新城', '嘉定工业区', '松江工业园'],
    stationLocations: ['外滩', '陆家嘴', '南京路', '静安寺', '新天地', '田子坊', '世博园', '豫园', '徐家汇', '五角场'],
    zones: ['浦东', '浦西', '内环', '中环', '外环', '居民区', '商业区', '工业区', '办公区', '停车场'],
    floors: ['1楼', '2楼', '3楼', '地下1层', '地下2层', '室外', '设备房']
  },
  dalian: {
    name: '大连',
    center: [121.6147, 38.9140],
    districts: ['中山区', '西岗区', '沙河口区', '甘井子区', '旅顺口区', '金州区', '普兰店区', '长海县'],
    communities: ['星海花园', '滨海花园', '华乐小区', '民主广场', '人民广场', '三八广场', '港湾广场', '胜利广场', '友好广场', '中山广场'],
    industrialAreas: ['大连经济技术开发区', '金州新区', '旅顺开发区', '普湾新区', '长兴岛开发区', '花园口工业区'],
    stationLocations: ['星海广场', '老虎滩', '棒棰岛', '付家庄', '金石滩', '发现王国', '森林动物园', '俄罗斯风情街', '渔人码头', '东港'],
    zones: ['开发区', '老城区', '新市区', '港口区', '工业区', '居民区', '商业区', '旅游区', '办公区', '停车场'],
    floors: ['1楼', '2楼', '地下1层', '室外', '设备房']
  },
  shenyang: {
    name: '沈阳',
    center: [123.4291, 41.7968],
    districts: ['沈河区', '和平区', '大东区', '皇姑区', '铁西区', '浑南区', '于洪区', '沈北新区', '苏家屯区', '辽中区'],
    communities: ['沈阳花园', '北陵小区', '太原街公寓', '中街华府', '铁西广场', '奥体中心', '青年大街', '北站CBD', '市政府', '五里河'],
    industrialAreas: ['沈阳经济技术开发区', '铁西新区', '浑南新区', '沈北新区', '机床城', '汽车城'],
    stationLocations: ['中街', '太原街', '北陵公园', '张氏帅府', '沈阳故宫', '奥体中心', '九一八纪念馆', '棋盘山', '怪坡', '世博园'],
    zones: ['老城区', '新城区', '工业区', '商业区', '居民区', '政务区', '开发区', '旅游区', '办公区', '停车场'],
    floors: ['1楼', '2楼', '地下1层', '室外', '设备房']
  },
  chengdu: {
    name: '成都',
    center: [104.0668, 30.5728],
    districts: ['锦江区', '青羊区', '金牛区', '武侯区', '成华区', '龙泉驿区', '青白江区', '新都区', '温江区', '双流区'],
    communities: ['锦江花园', '浣花溪', '宽窄巷子', '春熙路', '太古里', 'IFS国金', '环球中心', '世纪城', '天府软件园', '麓湖'],
    industrialAreas: ['成都高新区', '天府新区', '经开区', '青羊工业区', '武侯科技园', '龙潭工业园'],
    stationLocations: ['春熙路', '太古里', '宽窄巷子', '锦里', '武侯祠', '杜甫草堂', '青城山', '都江堰', '天府广场', '环球中心'],
    zones: ['高新区', '天府新区', '老城区', '锦江区', '武侯区', '居民区', '商业区', '工业区', '办公区', '停车场'],
    floors: ['1楼', '2楼', '地下1层', '室外', '设备房']
  },
  guangzhou: {
    name: '广州',
    center: [113.2644, 23.1291],
    districts: ['天河区', '越秀区', '海珠区', '荔湾区', '白云区', '黄埔区', '番禺区', '花都区', '南沙区', '增城区'],
    communities: ['珠江新城', '天河北', '二沙岛', '滨江东', '琶洲', '大学城', '珠江帝景', '碧桂园', '万科城', '雅居乐'],
    industrialAreas: ['广州开发区', '科学城', '知识城', '番禺工业园', '花都汽车城', '白云工业园'],
    stationLocations: ['珠江新城', '天河城', '北京路', '上下九', '沙面', '琶洲展馆', '白云山', '长隆', '广州塔', '陈家祠'],
    zones: ['天河', '越秀', '海珠', '荔湾', '白云', '居民区', '商业区', '工业区', '办公区', '停车场'],
    floors: ['1楼', '2楼', '地下1层', '室外', '设备房']
  },
  shenzhen: {
    name: '深圳',
    center: [114.0579, 22.5431],
    districts: ['福田区', '罗湖区', '南山区', '盐田区', '宝安区', '龙岗区', '龙华区', '坪山区', '光明区', '大鹏新区'],
    communities: ['福田中心', '南山科技园', '罗湖口岸', '前海', '后海', '深圳湾', '华侨城', '蛇口', '龙华', '坂田'],
    industrialAreas: ['南山科技园', '前海深港合作区', '深圳湾科技生态园', '坂雪岗', '龙华硅谷', '坪山新区'],
    stationLocations: ['福田CBD', '华强北', '深圳湾', '海岸城', '世界之窗', '东部华侨城', '大梅沙', '小梅沙', '欢乐谷', '深圳北站'],
    zones: ['福田', '罗湖', '南山', '宝安', '龙岗', '居民区', '商业区', '工业区', '科技园', '停车场'],
    floors: ['1楼', '2楼', '地下1层', '室外', '设备房']
  },
  chongqing: {
    name: '重庆',
    center: [106.5516, 29.5630],
    districts: ['渝中区', '江北区', '渝北区', '沙坪坝区', '九龙坡区', '南岸区', '北碚区', '巴南区', '大渡口区', '万州区'],
    communities: ['解放碑', '江北嘴', '渝中半岛', '观音桥', '沙坪坝', '杨家坪', '南坪', '弹子石', '北碚新城', '巴南龙洲湾'],
    industrialAreas: ['两江新区', '重庆经开区', '西永微电园', '茶园工业园', '空港工业园', '长寿开发区'],
    stationLocations: ['解放碑', '洪崖洞', '长江索道', '磁器口', '渣子洞', '朝天门', '南滨路', '观音桥', '三峡广场', '鹅岭公园'],
    zones: ['渝中', '江北', '渝北', '沙坪坝', '九龙坡', '居民区', '商业区', '工业区', '办公区', '停车场'],
    floors: ['1楼', '2楼', '地下1层', '室外', '设备房']
  }
};

// 获取随机坐标（在城市范围内）
const getRandomCoords = (city, districtIndex = 0) => {
  const cityData = CITIES[city];
  const spread = 0.15; // 坐标扩散范围
  return [
    cityData.center[0] + (Math.random() - 0.5) * spread * 2,
    cityData.center[1] + (Math.random() - 0.5) * spread * 1.5
  ];
};

// 城市权重分配
const CITY_WEIGHTS = [
  { city: 'beijing', weight: 0.50 },  // 50% 北京
  { city: 'shanghai', weight: 0.10 }, // 10% 上海
  { city: 'dalian', weight: 0.06 },   // 6% 大连
  { city: 'shenyang', weight: 0.06 }, // 6% 沈阳
  { city: 'chengdu', weight: 0.07 },  // 7% 成都
  { city: 'guangzhou', weight: 0.08 }, // 8% 广州
  { city: 'shenzhen', weight: 0.08 }, // 8% 深圳
  { city: 'chongqing', weight: 0.05 }  // 5% 重庆
];

// 根据权重随机选择城市
const getRandomCity = () => {
  const random = Math.random();
  let cumulative = 0;
  for (const cw of CITY_WEIGHTS) {
    cumulative += cw.weight;
    if (random <= cumulative) return cw.city;
  }
  return 'beijing';
};

async function quickInit() {
  try {
    console.log('🔄 连接数据库...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ 连接成功\n');

    // 创建用户
    console.log('👤 创建用户...');
    const hashedPassword = await bcrypt.hash('123456', 12);
    await User.findOneAndUpdate({ username: 'admin' }, {
      username: 'admin', email: 'admin@charging.com', password: hashedPassword,
      role: 'admin', phone: '13800000001', balance: 10000
    }, { upsert: true });
    await User.findOneAndUpdate({ username: 'user' }, {
      username: 'user', email: 'user@charging.com', password: hashedPassword,
      role: 'user', phone: '13800000002', balance: 500
    }, { upsert: true });
    console.log('   ✅ 用户创建完成\n');

    // 清空旧设备
    console.log('🗑️ 清空旧设备数据...');
    await Device.deleteMany({});
    console.log('   ✅ 旧数据已清除\n');

    const createdDevices = [];
    let deviceIndex = 0;

    // 1. 100个移动充电机器人
    console.log('🤖 创建100个移动充电机器人...');
    for (let i = 1; i <= 100; i++) {
      const city = getRandomCity();
      const cityData = CITIES[city];
      const districtIndex = i % cityData.districts.length;
      const zoneIndex = i % cityData.zones.length;
      const status = ['available', 'busy', 'moving', 'charging', 'offline'][Math.floor(Math.random() * 5)];
      
      const device = new Device({
        deviceId: `ROBOT_${String(i).padStart(3, '0')}`,
        name: `移动充电机器人 #${String(i).padStart(3, '0')}`,
        type: 'mobile_robot',
        status: status,
        location: {
          type: 'Point',
          address: `${cityData.name}${cityData.districts[districtIndex]}${cityData.zones[zoneIndex]}停车场`,
          coordinates: getRandomCoords(city, districtIndex),
          zone: cityData.zones[zoneIndex],
          floor: cityData.floors[i % cityData.floors.length],
          city: city,
          district: cityData.districts[districtIndex]
        },
        power: { current: status === 'charging' ? Math.random() * 50 : 0, maxPower: [50, 60, 70, 80][i % 4], voltage: 380, current: Math.floor(Math.random() * 100), frequency: 50, powerFactor: 0.95 + Math.random() * 0.04 },
        battery: { currentLevel: Math.floor(Math.random() * 100), capacity: [80, 100, 120, 150][i % 4], temperature: 22 + Math.random() * 10, cycleCount: Math.floor(Math.random() * 150), health: 92 + Math.floor(Math.random() * 8) },
        robot: { speed: 3 + Math.random() * 3, range: 100 + Math.random() * 80, isMoving: status === 'moving', destination: status === 'moving' ? '目的地' + i : null, path: [], lastPositionUpdate: new Date() },
        connectivity: { signalStrength: 75 + Math.floor(Math.random() * 25), protocol: ['4g', '5g', 'wifi'][i % 3], lastHeartbeat: new Date() },
        maintenance: { firmwareVersion: '2.1.0', needsUpdate: Math.random() > 0.9, totalRuntime: Math.floor(Math.random() * 4000) },
        statistics: { totalSessions: Math.floor(Math.random() * 400), totalEnergy: Math.random() * 8000, totalRevenue: Math.random() * 12000 }
      });
      await device.save();
      if (i % 20 === 0) process.stdout.write('.');
    }
    console.log(' ✅\n');

    // 2. 260个家庭储能
    console.log('🏠 创建260个家庭储能系统...');
    for (let i = 1; i <= 260; i++) {
      const city = getRandomCity();
      const cityData = CITIES[city];
      const districtIndex = i % cityData.districts.length;
      const communityIndex = i % cityData.communities.length;
      const status = ['charging', 'discharging', 'available'][Math.floor(Math.random() * 3)];
      const capacity = [5, 7, 10, 13.5, 15, 20][i % 6];
      
      const device = new Device({
        deviceId: `HOME_${String(i).padStart(3, '0')}`,
        name: `家庭储能系统 #${String(i).padStart(3, '0')}`,
        type: 'home_storage',
        status: status,
        location: {
          type: 'Point',
          address: `${cityData.name}${cityData.districts[districtIndex]}${cityData.communities[communityIndex]}地下车库`,
          coordinates: getRandomCoords(city, districtIndex),
          zone: '居民区',
          floor: '地下车库',
          city: city,
          district: cityData.districts[districtIndex]
        },
        power: { current: status === 'charging' ? Math.random() * 4 : (status === 'discharging' ? -Math.random() * 2 : 0), maxPower: capacity * 0.5, voltage: 220, current: Math.floor(Math.random() * 20), frequency: 50, powerFactor: 0.96 + Math.random() * 0.03 },
        battery: { currentLevel: Math.floor(Math.random() * 100), capacity: capacity, temperature: 22 + Math.random() * 8, cycleCount: Math.floor(Math.random() * 400), health: 88 + Math.floor(Math.random() * 12) },
        storage: { totalCapacity: capacity, usableCapacity: capacity * 0.95, chargeRate: capacity * 0.5, dischargeRate: capacity * 0.5, efficiency: 93 + Math.floor(Math.random() * 5), peakShavingEnabled: Math.random() > 0.3, backupEnabled: Math.random() > 0.5 },
        connectivity: { signalStrength: 70 + Math.floor(Math.random() * 30), protocol: ['wifi', '4g', '5g'][i % 3], lastHeartbeat: new Date() },
        maintenance: { firmwareVersion: '1.5.0', needsUpdate: Math.random() > 0.85, totalRuntime: Math.floor(Math.random() * 8000) },
        statistics: { totalSessions: Math.floor(Math.random() * 800), totalEnergy: Math.random() * 15000, totalRevenue: Math.random() * 7500 }
      });
      await device.save();
      if (i % 30 === 0) process.stdout.write('.');
    }
    console.log(' ✅\n');

    // 3. 20个工商业储能
    console.log('🏢 创建20个工商业储能系统...');
    for (let i = 1; i <= 20; i++) {
      const city = getRandomCity();
      const cityData = CITIES[city];
      const districtIndex = i % cityData.districts.length;
      const industrialIndex = i % cityData.industrialAreas.length;
      const status = ['charging', 'discharging', 'available'][Math.floor(Math.random() * 3)];
      const capacity = [500, 1000, 1500, 2000, 2500, 3000][i % 6];
      
      const device = new Device({
        deviceId: `COMMERCIAL_${String(i).padStart(2, '0')}`,
        name: `工商业储能系统 #${String(i).padStart(2, '0')}`,
        type: 'commercial_storage',
        status: status,
        location: {
          type: 'Point',
          address: `${cityData.name}${cityData.districts[districtIndex]}${cityData.industrialAreas[industrialIndex]}${['A座','B座','主楼','厂房'][i % 4]}`,
          coordinates: getRandomCoords(city, districtIndex),
          zone: '工业园区',
          floor: '设备房',
          city: city,
          district: cityData.districts[districtIndex]
        },
        power: { current: status === 'charging' ? Math.random() * 150 : (status === 'discharging' ? -Math.random() * 100 : 0), maxPower: capacity * 0.08, voltage: 380, current: Math.floor(Math.random() * 400), frequency: 50, powerFactor: 0.97 + Math.random() * 0.02 },
        battery: { currentLevel: Math.floor(Math.random() * 100), capacity: capacity, temperature: 24 + Math.random() * 12, cycleCount: Math.floor(Math.random() * 250), health: 91 + Math.floor(Math.random() * 9) },
        storage: { totalCapacity: capacity, usableCapacity: capacity * 0.9, chargeRate: capacity * 0.04, dischargeRate: capacity * 0.04, efficiency: 95 + Math.floor(Math.random() * 3), peakShavingEnabled: true, backupEnabled: Math.random() > 0.4 },
        connectivity: { signalStrength: 85 + Math.floor(Math.random() * 15), protocol: ['wifi', '4g', '5g', 'lora'][i % 4], lastHeartbeat: new Date() },
        maintenance: { firmwareVersion: '3.0.0', needsUpdate: Math.random() > 0.8, totalRuntime: Math.floor(Math.random() * 18000) },
        statistics: { totalSessions: Math.floor(Math.random() * 400), totalEnergy: Math.random() * 400000, totalRevenue: Math.random() * 200000 }
      });
      await device.save();
    }
    console.log(' ✅\n');

    // 4. 30座充电站 x 10桩 = 300个充电桩
    console.log('🔌 创建30座充电站 (共300个充电桩)...');
    for (let station = 1; station <= 30; station++) {
      const city = getRandomCity();
      const cityData = CITIES[city];
      const stationLocationIndex = station % cityData.stationLocations.length;
      const stationName = cityData.stationLocations[stationLocationIndex];
      const zoneIndex = station % cityData.zones.length;
      const floorIndex = station % cityData.floors.length;
      const districtIndex = station % cityData.districts.length;
      
      for (let p = 1; p <= 10; p++) {
        const status = ['available', 'charging', 'offline', 'busy'][Math.floor(Math.random() * 4)];
        const maxPower = [60, 120, 180, 240][p % 4];
        
        const device = new Device({
          deviceId: `STATION_${String(station).padStart(2, '0')}_P${String(p).padStart(2, '0')}`,
          name: `${cityData.name}${stationName} #${station}-${p}号桩`,
          type: 'fixed_station',
          status: status,
          location: {
            type: 'Point',
            address: `${cityData.name}${cityData.districts[districtIndex]}${stationName}${station}区`,
            coordinates: getRandomCoords(city, districtIndex),
            zone: cityData.zones[zoneIndex],
            floor: cityData.floors[floorIndex],
            city: city,
            district: cityData.districts[districtIndex]
          },
          power: { current: status === 'charging' ? Math.random() * maxPower * 0.7 : 0, maxPower: maxPower, voltage: 380, current: status === 'charging' ? Math.floor(Math.random() * maxPower * 0.7) : 0, frequency: 50, powerFactor: 0.98 + Math.random() * 0.015 },
          battery: { currentLevel: status === 'charging' ? Math.floor(Math.random() * 70) + 20 : 100, capacity: 0, temperature: 22 + Math.random() * 12, cycleCount: 0, health: 100 },
          connectivity: { signalStrength: 88 + Math.floor(Math.random() * 12), protocol: ['wifi', '4g', '5g'][p % 3], lastHeartbeat: new Date() },
          maintenance: { firmwareVersion: '1.2.0', needsUpdate: Math.random() > 0.9, totalRuntime: Math.floor(Math.random() * 12000) },
          statistics: { totalSessions: Math.floor(Math.random() * 1500), totalEnergy: Math.random() * 35000, totalRevenue: Math.random() * 52500 }
        });
        await device.save();
      }
      if (station % 5 === 0) process.stdout.write('.');
    }
    console.log(' ✅\n');

    // 统计
    const total = await Device.countDocuments();
    const counts = await Device.aggregate([
      { $group: { _id: '$type', count: { $sum: 1 } } }
    ]);

    // 城市分布统计
    const cityCounts = await Device.aggregate([
      { $group: { _id: '$location.city', count: { $sum: 1 } } }
    ]);

    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🎉 数据库初始化完成！');
    console.log(`📊 总设备数: ${total}`);
    console.log('\n📍 设备类型分布:');
    counts.forEach(c => {
      const names = { mobile_robot: '移动机器人', home_storage: '家庭储能', commercial_storage: '工商业储能', fixed_station: '充电桩' };
      console.log(`   ${names[c._id] || c._id}: ${c.count}`);
    });
    console.log('\n🌍 城市分布:');
    cityCounts.forEach(c => {
      const cityName = CITIES[c._id]?.name || c._id;
      console.log(`   ${cityName}: ${c.count} 台设备`);
    });
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  } catch (error) {
    console.error('❌ 错误:', error.message);
  } finally {
    await mongoose.connection.close();
    console.log('👋 数据库连接已关闭');
  }
}

quickInit();
