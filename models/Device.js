const mongoose = require('mongoose');

// 设备类型定义
const deviceSchema = new mongoose.Schema({
  // 基础信息
  name: {
    type: String,
    required: true
  },
  deviceId: {
    type: String,
    required: true,
    unique: true
  },
  type: {
    type: String,
    enum: ['mobile_robot', 'home_storage', 'commercial_storage', 'fixed_station'],
    required: true
  },
  
  // 状态信息
  status: {
    type: String,
    enum: ['available', 'busy', 'charging', 'moving', 'discharging', 'offline', 'maintenance', 'error'],
    default: 'available'
  },
  
  // 位置信息
  location: {
    type: {
      type: String,
      enum: ['Point', 'String'],
      default: 'String'
    },
    coordinates: {
      // 对于移动机器人：[经度, 纬度]
      // 对于固定设备：具体地址字符串
      type: mongoose.Schema.Types.Mixed
    },
    address: String,
    floor: String,
    zone: String
  },
  
  // 电力参数
  power: {
    current: { type: Number, default: 0 },      // 当前功率 (kW)
    maxPower: { type: Number, required: true },  // 最大功率 (kW)
    voltage: { type: Number, default: 380 },     // 电压 (V)
    current: { type: Number, default: 0 },      // 电流 (A)
    frequency: { type: Number, default: 50 },   // 频率 (Hz)
    powerFactor: { type: Number, default: 0.95 } // 功率因数
  },
  
  // 电池信息
  battery: {
    currentLevel: { type: Number, default: 100, min: 0, max: 100 }, // 当前电量 (%)
    capacity: { type: Number, required: true },                     // 电池容量 (kWh)
    temperature: { type: Number, default: 25 },                    // 温度 (°C)
    cycleCount: { type: Number, default: 0 },                     // 循环次数
    health: { type: Number, default: 100, min: 0, max: 100 }     // 电池健康度 (%)
  },
  
  // 移动机器人特有属性
  robot: {
    speed: { type: Number, default: 5 },              // 移动速度 (km/h)
    range: { type: Number, default: 100 },            // 续航里程 (km)
    destination: String,                              // 目标位置
    estimatedArrival: Date,                          // 预计到达时间
    path: [String],                                  // 路径规划
    isMoving: { type: Boolean, default: false },     // 是否正在移动
    lastPositionUpdate: { type: Date, default: Date.now }
  },
  
  // 储能设备特有属性
  storage: {
    totalCapacity: Number,     // 总容量 (kWh)
    usableCapacity: Number,     // 可用容量 (kWh)
    chargeRate: Number,         // 充电功率 (kW)
    dischargeRate: Number,      // 放电功率 (kW)
    efficiency: Number,         // 系统效率 (%)
    dailyEnergyFlow: Number,    // 日能量流动 (kWh)
    peakShavingEnabled: Boolean, // 峰谷套利功能
    backupEnabled: Boolean       // 备用电源功能
  },
  
  // 充电服务信息
  charging: {
    isActive: { type: Boolean, default: false },     // 是否正在充电
    sessionStart: Date,                               // 充电开始时间
    sessionEnd: Date,                                 // 充电结束时间
    energyDelivered: { type: Number, default: 0 },     // 已输送电量 (kWh)
    sessionId: String,                                 // 充电会话ID
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    estimatedCompletion: Date                           // 预计完成时间
  },
  
  // 通信和连接
  connectivity: {
    signalStrength: { type: Number, default: 100, min: 0, max: 100 }, // 信号强度 (%)
    lastHeartbeat: { type: Date, default: Date.now },
    protocol: { type: String, enum: ['wifi', '4g', '5g', 'lora'], default: '4g' },
    ipAddress: String,
    macAddress: String
  },
  
  // 故障和告警
  faults: [{
    code: String,                                      // 故障代码
    type: { type: String, enum: ['warning', 'error', 'critical'] },
    description: String,                               // 故障描述
    timestamp: { type: Date, default: Date.now },
    resolved: { type: Boolean, default: false },
    resolvedAt: Date
  }],
  
  // 维护信息
  maintenance: {
    lastService: Date,                                  // 上次维护时间
    nextService: Date,                                  // 下次维护时间
    serviceInterval: { type: Number, default: 8760 },   // 维护间隔 (小时)
    firmwareVersion: { type: String, default: '1.0.0' }, // 固件版本
    needsUpdate: { type: Boolean, default: false },     // 需要更新
    totalRuntime: { type: Number, default: 0 },         // 总运行时间 (小时)
    uptime: { type: Number, default: 0 }               // 本月运行时间 (小时)
  },
  
  // 统计数据
  statistics: {
    totalSessions: { type: Number, default: 0 },        // 总充电次数
    totalEnergy: { type: Number, default: 0 },          // 总充电量 (kWh)
    totalRevenue: { type: Number, default: 0 },        // 总收入 (元)
    averageSessionDuration: Number,                     // 平均充电时长 (分钟)
    peakPower: Number,                                  // 历史峰值功率 (kW)
    efficiencyRating: { type: Number, default: 95, min: 0, max: 100 } // 效率评级
  },
  
  // 元数据
  metadata: {
    manufacturer: String,       // 制造商
    model: String,             // 型号
    serialNumber: String,      // 序列号
    purchaseDate: Date,        // 购买日期
    warrantyExpiry: Date,      // 保修到期
    owner: String,            // 所有者
    notes: String             // 备注
  },
  
  // 系统字段
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, {
  timestamps: true
});

// 索引
deviceSchema.index({ 'deviceId': 1 });
deviceSchema.index({ 'type': 1 });
deviceSchema.index({ 'status': 1 });
deviceSchema.index({ 'location.coordinates': '2dsphere' }); // 地理位置索引

module.exports = mongoose.model('Device', deviceSchema);