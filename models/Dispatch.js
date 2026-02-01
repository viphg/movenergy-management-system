const mongoose = require('mongoose');

// 调度任务模型
const dispatchSchema = new mongoose.Schema({
  // 基础信息
  taskId: {
    type: String,
    required: true,
    unique: true
  },
  type: {
    type: String,
    enum: ['charging_request', 'robot_dispatch', 'maintenance', 'emergency', 'scheduled_maintenance'],
    required: true
  },
  priority: {
    type: String,
    enum: ['low', 'normal', 'high', 'urgent', 'emergency'],
    default: 'normal'
  },
  status: {
    type: String,
    enum: ['pending', 'assigned', 'in_progress', 'completed', 'failed', 'cancelled'],
    default: 'pending'
  },
  
  // 用户信息
  user: {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    name: String,
    contact: String,
    priority: String // VIP用户标识
  },
  
  // 设备信息
  device: mongoose.Schema.Types.Mixed,
  
  // 位置信息
  locations: {
    pickup: {
      address: String,
      coordinates: [Number], // [经度, 纬度]
      floor: String,
      instructions: String
    },
    destination: {
      address: String,
      coordinates: [Number],
      floor: String,
      instructions: String
    },
    current: {
      coordinates: [Number],
      timestamp: Date
    }
  },
  
  // 时间信息
  schedule: {
    requestedAt: { type: Date, default: Date.now },
    startTime: Date,              // 开始时间
    estimatedDuration: Number,     // 预计时长 (分钟)
    endTime: Date,                 // 结束时间
    deadline: Date,               // 截止时间
    flexibleTiming: Boolean        // 是否灵活时间
  },
  
  // 充电需求
  charging: {
    vehicleType: String,           // 车辆类型
    batteryCapacity: Number,      // 电池容量 (kWh)
    currentLevel: Number,          // 当前电量 (%)
    targetLevel: Number,          // 目标电量 (%)
    requiredEnergy: Number,        // 需要电量 (kWh)
    powerRequirement: Number,     // 功率需求 (kW)
    connectorType: String,        // 充电接口类型
    estimatedCost: Number          // 预估费用
  },
  
  // 路径规划
  routing: {
    path: [{
      point: [Number],           // 路径点 [经度, 纬度]
      timestamp: Date,
      estimatedTime: Number       // 预计到达时间 (分钟)
    }],
    distance: Number,             // 总距离 (km)
    estimatedTravelTime: Number,  // 预计行驶时间 (分钟)
    trafficCondition: String,     // 交通状况
    alternativeRoutes: Number     // 备选路线数量
  },
  
  // 执行信息
  execution: {
    assignedAt: Date,            // 分配时间
    startedAt: Date,             // 开始时间
    arrivedAt: Date,             // 到达时间
    chargingStartedAt: Date,     // 充电开始时间
    chargingCompletedAt: Date,   // 充电完成时间
    completedAt: Date,           // 任务完成时间
    actualDuration: Number,      // 实际时长 (分钟)
    actualEnergy: Number,        // 实际充电量 (kWh)
    actualCost: Number           // 实际费用
  },
  
  // 状态跟踪
  tracking: {
    lastUpdate: { type: Date, default: Date.now },
    progress: { type: Number, default: 0, min: 0, max: 100 }, // 进度百分比
    currentPhase: {
      type: String,
      enum: ['dispatching', 'moving_to_pickup', 'pickup', 'moving_to_destination', 'charging', 'returning', 'completed'],
      default: 'dispatching'
    },
    notes: String,
    estimatedRemaining: Number   // 剩余时间 (分钟)
  },
  
  // 沟通记录
  communications: [{
    type: { type: String, enum: ['notification', 'alert', 'update', 'message'] },
    message: String,
    recipient: String,
    timestamp: { type: Date, default: Date.now },
    method: String // app, sms, email, call
  }],
  
  // 故障和异常
  issues: [{
    type: String,
    description: String,
    severity: String,
    timestamp: { type: Date, default: Date.now },
    resolved: { type: Boolean, default: false },
    resolvedAt: Date
  }],
  
  // 成本和计费
  billing: {
    baseFee: Number,             // 基础费用
    travelFee: Number,           // 出行费用
    energyFee: Number,            // 能量费用
    timeFee: Number,             // 时间费用
    totalFee: Number,            // 总费用
    currency: { type: String, default: 'CNY' },
    paymentStatus: { type: String, enum: ['pending', 'paid', 'refunded'], default: 'pending' },
    paymentMethod: String,
    invoiceId: String
  },
  
  // 评价和反馈
  feedback: {
    userRating: { type: Number, min: 1, max: 5 }, // 用户评分
    userComment: String,         // 用户评论
    systemRating: Number,         // 系统评分
    efficiency: Number,          // 效率评分
    serviceQuality: Number,      // 服务质量评分
    recommendations: [String]     // 改进建议
  },
  
  // 元数据
  metadata: {
    source: String,              // 任务来源 (app, web, auto)
    assignedBy: String,          // 分配人员
    modifiedBy: String,          // 修改人员
    version: { type: Number, default: 1 },
    tags: [String]               // 标签
  }
}, {
  timestamps: true
});

// 索引
dispatchSchema.index({ 'taskId': 1 });
dispatchSchema.index({ 'status': 1 });
dispatchSchema.index({ 'type': 1 });
dispatchSchema.index({ 'priority': 1 });
dispatchSchema.index({ 'schedule.requestedAt': -1 });
dispatchSchema.index({ 'device.deviceId': 1 });
dispatchSchema.index({ 'user.userId': 1 });

module.exports = mongoose.model('Dispatch', dispatchSchema);