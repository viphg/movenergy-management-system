const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  },
  phone: {
    type: String,
    required: true
  },
  
  // 会员等级
  membership: {
    level: {
      type: String,
      enum: ['bronze', 'silver', 'gold', 'platinum', 'diamond'],
      default: 'bronze'
    },
    points: {
      type: Number,
      default: 0
    },
    joinDate: {
      type: Date,
      default: Date.now
    },
    totalCharging: {
      type: Number,
      default: 0 // 总充电量(kWh)
    },
    totalOrders: {
      type: Number,
      default: 0 // 总订单数
    }
  },
  
  // 财务信息
  balance: {
    type: Number,
    default: 100.0 // 余额
  },
  credit: {
    type: Number,
    default: 0 // 积分
  },
  
  // 充电偏好
  preferences: {
    preferredPower: { type: Number, default: 22 }, // 偏好充电功率
    autoStopAt: { type: Number, default: 80 },   // 自动停止充电百分比
    notifications: {
      chargingComplete: { type: Boolean, default: true },
      reservationReminder: { type: Boolean, default: true },
      promotions: { type: Boolean, default: true }
    }
  },
  
  // 车辆信息
  vehicles: [{
    make: String,
    model: String,
    year: Number,
    batteryCapacity: Number, // 电池容量(kWh)
    licensePlate: String,
    isDefault: { type: Boolean, default: false }
  }],
  
  // 支付方式
  paymentMethods: [{
    type: { type: String, enum: ['alipay', 'wechat', 'credit_card', 'bank_transfer'] },
    provider: String, // 支付提供商
    accountId: String, // 账户标识
    isDefault: { type: Boolean, default: false },
    isVerified: { type: Boolean, default: false }
  }],
  
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('User', userSchema);