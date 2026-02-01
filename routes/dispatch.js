const express = require('express');
const Dispatch = require('../models/Dispatch');
const Device = require('../models/Device');
const { auth, adminAuth } = require('../middleware/auth');
const router = express.Router();

// 创建充电请求/调度任务
router.post('/request', auth, async (req, res) => {
  try {
    const { 
      deviceType, location, charging, schedule, vehicleInfo 
    } = req.body;
    
    // 生成任务ID
    const taskId = `TASK_${Date.now()}_${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
    
    // 查找最近的可用设备
    const availableDevice = await Device.findOne({
      type: deviceType || 'mobile_robot',
      status: 'available',
      'battery.currentLevel': { $gte: 20 } // 至少20%电量
    }).sort({ 'battery.currentLevel': -1 });
    
    if (!availableDevice) {
      return res.status(404).json({ 
        message: '暂无可用设备，请稍后重试' 
      });
    }
    
    // 计算预估费用
    const estimatedCost = calculateEstimatedCost(charging, location);
    
    // 创建调度任务
    const dispatch = new Dispatch({
      taskId,
      type: 'charging_request',
      user: {
        userId: req.user._id,
        name: req.user.username,
        contact: req.user.phone
      },
      device: {
        deviceId: availableDevice._id,
        name: availableDevice.name,
        type: availableDevice.type,
        currentLocation: availableDevice.location.address
      },
      locations: {
        pickup: availableDevice.location,
        destination: location
      },
      charging,
      schedule: {
        ...schedule,
        requestedAt: new Date()
      },
      billing: {
        estimatedCost,
        currency: 'CNY'
      }
    });
    
    await dispatch.save();
    
    // 更新设备状态
    availableDevice.status = 'busy';
    availableDevice.robot.destination = location.address;
    availableDevice.robot.isMoving = true;
    await availableDevice.save();
    
    // 发送实时通知
    req.app.get('io').emit('new_dispatch', {
      taskId,
      deviceName: availableDevice.name,
      estimatedArrival: calculateEstimatedArrival(availableDevice.location, location)
    });
    
    res.status(201).json({ 
      message: '充电请求创建成功', 
      dispatch: {
        taskId,
        estimatedCost,
        deviceName: availableDevice.name,
        estimatedArrival: calculateEstimatedArrival(availableDevice.location, location)
      }
    });
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 获取调度任务列表
router.get('/', auth, async (req, res) => {
  try {
    const { status, type, priority, page = 1, limit = 20 } = req.query;
    const filter = {};
    
    // 普通用户只能看到自己的任务
    if (req.user.role !== 'admin') {
      filter['user.userId'] = req.user._id;
    }
    
    if (status) filter.status = status;
    if (type) filter.type = type;
    if (priority) filter.priority = priority;
    
    const dispatches = await Dispatch.find(filter)
      .populate('user.userId', 'username email')
      .populate('device.deviceId', 'name type status')
      .sort({ 'schedule.requestedAt': -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
      
    const total = await Dispatch.countDocuments(filter);
    
    res.json({
      dispatches,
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

// 获取调度任务详情
router.get('/:taskId', auth, async (req, res) => {
  try {
    const dispatch = await Dispatch.findOne({ taskId: req.params.taskId })
      .populate('user.userId', 'username email phone')
      .populate('device.deviceId', 'name type status location');
    
    if (!dispatch) {
      return res.status(404).json({ message: '调度任务不存在' });
    }
    
    // 权限检查
    if (req.user.role !== 'admin' && 
        dispatch.user.userId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: '无权访问此任务' });
    }
    
    res.json(dispatch);
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 更新任务状态（管理员或系统）
router.put('/:taskId/status', auth, async (req, res) => {
  try {
    const { status, notes, currentPhase } = req.body;
    const dispatch = await Dispatch.findOne({ taskId: req.params.taskId });
    
    if (!dispatch) {
      return res.status(404).json({ message: '调度任务不存在' });
    }
    
    // 权限检查
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: '只有管理员可以更新任务状态' });
    }
    
    // 更新状态
    dispatch.status = status;
    if (notes) dispatch.tracking.notes = notes;
    if (currentPhase) dispatch.tracking.currentPhase = currentPhase;
    dispatch.tracking.lastUpdate = new Date();
    
    // 根据状态更新执行时间
    const now = new Date();
    switch (status) {
      case 'assigned':
        dispatch.execution.assignedAt = now;
        break;
      case 'in_progress':
        dispatch.execution.startedAt = now;
        break;
      case 'completed':
        dispatch.execution.completedAt = now;
        dispatch.tracking.progress = 100;
        break;
      case 'failed':
        dispatch.tracking.progress = 0;
        break;
    }
    
    await dispatch.save();
    
    // 发送状态更新通知
    req.app.get('io').emit('dispatch_status_update', {
      taskId: dispatch.taskId,
      status,
      userId: dispatch.user.userId
    });
    
    res.json({ message: '任务状态更新成功', dispatch });
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 取消调度任务
router.post('/:taskId/cancel', auth, async (req, res) => {
  try {
    const { reason } = req.body;
    const dispatch = await Dispatch.findOne({ taskId: req.params.taskId });
    
    if (!dispatch) {
      return res.status(404).json({ message: '调度任务不存在' });
    }
    
    // 权限检查
    if (req.user.role !== 'admin' && 
        dispatch.user.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: '无权取消此任务' });
    }
    
    // 只有待处理或已分配的任务可以取消
    if (!['pending', 'assigned'].includes(dispatch.status)) {
      return res.status(400).json({ message: '任务已开始执行，无法取消' });
    }
    
    dispatch.status = 'cancelled';
    if (reason) {
      dispatch.issues.push({
        type: 'cancellation',
        description: reason,
        severity: 'info'
      });
    }
    
    await dispatch.save();
    
    // 释放设备
    if (dispatch.device.deviceId) {
      await Device.findByIdAndUpdate(dispatch.device.deviceId, {
        status: 'available',
        'robot.isMoving': false,
        'robot.destination': null
      });
    }
    
    res.json({ message: '任务取消成功' });
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 获取调度统计数据
router.get('/stats/overview', auth, async (req, res) => {
  try {
    const stats = await Promise.all([
      Dispatch.countDocuments({ status: 'pending' }),
      Dispatch.countDocuments({ status: 'assigned' }),
      Dispatch.countDocuments({ status: 'in_progress' }),
      Dispatch.countDocuments({ status: 'completed' }),
      Dispatch.countDocuments({ status: 'failed' })
    ]);
    
    const [pending, assigned, inProgress, completed, failed] = stats;
    
    // 今日统计
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const todayStats = await Promise.all([
      Dispatch.countDocuments({ 
        'schedule.requestedAt': { $gte: today }
      }),
      Dispatch.countDocuments({ 
        'schedule.requestedAt': { $gte: today },
        status: 'completed'
      })
    ]);
    
    const [todayTotal, todayCompleted] = todayStats;
    
    // 平均响应时间
    const responseTimeStats = await Dispatch.aggregate([
      { $match: { 
        status: 'completed',
        'execution.assignedAt': { $exists: true },
        'execution.startedAt': { $exists: true }
      }},
      { $project: {
        responseTime: { 
          $subtract: ['$execution.startedAt', '$execution.assignedAt'] 
        }
      }},
      { $group: {
        _id: null,
        avgResponseTime: { $avg: '$responseTime' }
      }}
    ]);
    
    const avgResponseTime = responseTimeStats[0]?.avgResponseTime || 0;
    
    res.json({
      taskCounts: {
        pending,
        assigned,
        in_progress: inProgress,
        completed,
        failed,
        total: pending + assigned + inProgress + completed + failed
      },
      todayStats: {
        requested: todayTotal,
        completed: todayCompleted,
        completionRate: todayTotal > 0 ? (todayCompleted / todayTotal * 100).toFixed(1) : 0
      },
      performance: {
        avgResponseTime: Math.round(avgResponseTime / 1000 / 60), // 转换为分钟
        successRate: ((completed / (completed + failed)) * 100).toFixed(1)
      }
    });
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 获取实时调度队列
router.get('/queue/realtime', adminAuth, async (req, res) => {
  try {
    const queue = await Dispatch.find({
      status: { $in: ['pending', 'assigned', 'in_progress'] }
    })
      .populate('user.userId', 'username')
      .populate('device.deviceId', 'name type status battery')
      .sort({ priority: -1, 'schedule.requestedAt': 1 })
      .limit(50);
    
    res.json(queue);
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 辅助函数：计算预估费用
function calculateEstimatedCost(charging, location) {
  const baseFee = 10; // 基础费用
  const distanceFee = Math.random() * 20; // 距离费用
  const energyFee = (charging.requiredEnergy || 20) * 1.2; // 能量费用
  const timeFee = (charging.estimatedDuration || 60) * 0.5; // 时间费用
  
  return baseFee + distanceFee + energyFee + timeFee;
}

// 辅助函数：计算预计到达时间
function calculateEstimatedArrival(fromLocation, toLocation) {
  // 简化的距离计算
  const distance = Math.random() * 10 + 1; // 1-11km
  const speed = 5; // 平均速度 5km/h
  const arrivalMinutes = Math.round(distance / speed * 60);
  
  const arrivalTime = new Date();
  arrivalTime.setMinutes(arrivalTime.getMinutes() + arrivalMinutes);
  
  return {
    estimatedMinutes: arrivalMinutes,
    estimatedTime: arrivalTime
  };
}

module.exports = router;