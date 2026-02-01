const express = require('express');
const Device = require('../models/Device');
const { auth, adminAuth } = require('../middleware/auth');
const router = express.Router();

// 获取所有设备（支持筛选和分页）
router.get('/', auth, async (req, res) => {
  try {
    const { type, status, page = 1, limit = 20, location } = req.query;
    const filter = {};
    
    if (type) filter.type = type;
    if (status) filter.status = status;
    if (location) {
      filter.$or = [
        { 'location.address': { $regex: location, $options: 'i' } },
        { 'location.zone': { $regex: location, $options: 'i' } }
      ];
    }
    
    const devices = await Device.find(filter)
      .sort({ updatedAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
      
    const total = await Device.countDocuments(filter);
    
    res.json({
      devices,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 获取单个设备详情
router.get('/:id', auth, async (req, res) => {
  try {
    const device = await Device.findById(req.params.id);
    if (!device) {
      return res.status(404).json({ message: '设备不存在' });
    }
    res.json(device);
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 创建新设备（管理员）
router.post('/', adminAuth, async (req, res) => {
  try {
    const deviceData = {
      ...req.body,
      deviceId: req.body.deviceId || `DEV_${Date.now()}_${Math.random().toString(36).substr(2, 6).toUpperCase()}`
    };
    
    const device = new Device(deviceData);
    await device.save();
    
    res.status(201).json({ message: '设备创建成功', device });
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 更新设备信息
router.put('/:id', adminAuth, async (req, res) => {
  try {
    const device = await Device.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );
    
    if (!device) {
      return res.status(404).json({ message: '设备不存在' });
    }
    
    res.json({ message: '设备更新成功', device });
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 删除设备（管理员）
router.delete('/:id', adminAuth, async (req, res) => {
  try {
    const device = await Device.findByIdAndDelete(req.params.id);
    if (!device) {
      return res.status(404).json({ message: '设备不存在' });
    }
    res.json({ message: '设备删除成功' });
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 获取设备统计数据
router.get('/stats/overview', auth, async (req, res) => {
  try {
    const stats = await Promise.all([
      Device.countDocuments({ type: 'mobile_robot' }),
      Device.countDocuments({ type: 'home_storage' }),
      Device.countDocuments({ type: 'commercial_storage' }),
      Device.countDocuments({ type: 'fixed_station' }),
      Device.countDocuments({ status: 'available' }),
      Device.countDocuments({ status: 'busy' }),
      Device.countDocuments({ status: 'charging' }),
      Device.countDocuments({ status: 'offline' })
    ]);
    
    const [robots, homeStorage, commercialStorage, fixedStations, available, busy, charging, offline] = stats;
    
    // 计算总功率和总容量
    const powerStats = await Device.aggregate([
      {
        $group: {
          _id: '$type',
          totalPower: { $sum: '$power.current' },
          totalCapacity: { $sum: '$battery.capacity' },
          avgBatteryLevel: { $avg: '$battery.currentLevel' }
        }
      }
    ]);
    
    res.json({
      deviceCounts: {
        mobile_robots: robots,
        home_storage: homeStorage,
        commercial_storage: commercialStorage,
        fixed_stations: fixedStations,
        total: robots + homeStorage + commercialStorage + fixedStations
      },
      statusCounts: {
        available,
        busy,
        charging,
        offline,
        total: available + busy + charging + offline
      },
      powerStats
    });
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 获取移动机器人位置信息
router.get('/robots/positions', auth, async (req, res) => {
  try {
    const robots = await Device.find({ 
      type: 'mobile_robot',
      status: { $ne: 'offline' }
    }).select('deviceId name location robot battery status');
    
    res.json(robots);
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 设备控制命令
router.post('/:id/control', adminAuth, async (req, res) => {
  try {
    const { command, parameters } = req.body;
    const device = await Device.findById(req.params.id);
    
    if (!device) {
      return res.status(404).json({ message: '设备不存在' });
    }
    
    // 处理不同类型的控制命令
    switch (command) {
      case 'dispatch':
        // 派遣移动机器人
        if (device.type === 'mobile_robot') {
          device.robot.destination = parameters.destination;
          device.robot.estimatedArrival = parameters.estimatedArrival;
          device.robot.isMoving = true;
          device.status = 'moving';
        }
        break;
        
      case 'charge':
        // 开始充电
        device.charging.isActive = true;
        device.charging.sessionStart = new Date();
        device.status = 'charging';
        break;
        
      case 'stop_charge':
        // 停止充电
        device.charging.isActive = false;
        device.charging.sessionEnd = new Date();
        device.status = 'available';
        break;
        
      case 'maintenance':
        // 进入维护模式
        device.status = 'maintenance';
        break;
        
      case 'restart':
        // 重启设备
        device.status = 'offline';
        setTimeout(() => {
          device.status = 'available';
          device.save();
        }, 30000); // 30秒后恢复
        break;
        
      default:
        return res.status(400).json({ message: '未知控制命令' });
    }
    
    await device.save();
    res.json({ message: '命令执行成功', device });
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 获取设备历史数据
router.get('/:id/history', auth, async (req, res) => {
  try {
    const { startDate, endDate, type = 'all' } = req.query;
    const device = await Device.findById(req.params.id);
    
    if (!device) {
      return res.status(404).json({ message: '设备不存在' });
    }
    
    // 这里应该从时序数据库获取历史数据
    // 现在返回模拟数据
    const history = {
      deviceId: device.deviceId,
      name: device.name,
      type: device.type,
      data: generateMockHistoryData(startDate, endDate, type)
    };
    
    res.json(history);
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 生成模拟历史数据
function generateMockHistoryData(startDate, endDate, type) {
  const data = [];
  const now = new Date();
  const days = Math.floor((now - new Date(startDate || now - 7 * 24 * 60 * 60 * 1000)) / (24 * 60 * 60 * 1000));
  
  for (let i = 0; i < days; i++) {
    const date = new Date(now - i * 24 * 60 * 60 * 1000);
    data.push({
      timestamp: date,
      power: Math.random() * 50,
      batteryLevel: 100 - i * 0.5,
      status: Math.random() > 0.2 ? 'available' : 'busy',
      energyDelivered: Math.random() * 100
    });
  }
  
  return data.reverse();
}

module.exports = router;