const mongoose = require('mongoose');

const reservationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  charger: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Charger',
    required: true
  },
  
  // 预约时间
  reservationTime: {
    type: Date,
    required: true
  },
  duration: {
    type: Number,
    required: true // 预约时长(分钟)
  },
  
  // 状态
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'in_progress', 'completed', 'cancelled', 'expired'],
    default: 'pending'
  },
  
  // 实际使用
  actualStartTime: Date,
  actualEndTime: Date,
  actualDuration: Number, // 实际使用时长(分钟)
  
  // 费用估算
  estimatedCost: Number,
  actualCost: Number,
  
  // 通知设置
  notifications: {
    reminder15: { type: Boolean, default: true }, // 15分钟前提醒
    reminder5: { type: Boolean, default: true },  // 5分钟前提醒
    ready: { type: Boolean, default: true }       // 充电桩就绪通知
  },
  
  // 取消信息
  cancelledAt: Date,
  cancelReason: String,
  cancelledBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Reservation', reservationSchema);