const mongoose = require('mongoose');

const chargerSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  location: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['available', 'charging', 'offline', 'maintenance', 'fault'],
    default: 'available'
  },
  power: {
    type: Number,
    required: true // 当前功率(kW)
  },
  maxPower: {
    type: Number,
    required: true,
    default: 50 // 最大功率(kW)
  },
  currentCharge: {
    type: Number,
    default: 0 // 当前充电量(kWh)
  },
  totalCharge: {
    type: Number,
    default: 0 // 累计充电量(kWh)
  },
  qrCode: {
    type: String,
    required: true // 充电桩唯一标识
  },
  
  // 实时监控数据
  telemetry: {
    voltage: { type: Number, default: 380 }, // 电压(V)
    current: { type: Number, default: 0 },   // 电流(A)
    temperature: { type: Number, default: 25 }, // 温度(°C)
    frequency: { type: Number, default: 50 },   // 频率(Hz)
    powerFactor: { type: Number, default: 0.95 }, // 功率因数
    energyToday: { type: Number, default: 0 },    // 今日充电量(kWh)
    uptime: { type: Number, default: 0 }          // 运行时间(小时)
  },
  
  // 故障信息
  faults: [{
    type: { type: String, enum: ['over_voltage', 'under_voltage', 'over_current', 'over_temperature', 'communication_error', 'ground_fault'] },
    timestamp: { type: Date, default: Date.now },
    severity: { type: String, enum: ['low', 'medium', 'high', 'critical'] },
    description: String,
    resolved: { type: Boolean, default: false }
  }],
  
  // 维护信息
  maintenance: {
    lastService: { type: Date },
    nextService: { type: Date },
    serviceInterval: { type: Number, default: 8760 }, // 维护间隔(小时)
    otaVersion: { type: String, default: '1.0.0' },   // OTA版本
    needsUpdate: { type: Boolean, default: false }
  },
  
  lastHeartbeat: {
    type: Date,
    default: Date.now
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Charger', chargerSchema);