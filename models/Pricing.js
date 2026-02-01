const mongoose = require('mongoose');

const pricingSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  description: String,
  
  // 分时电价
  timeSlots: [{
    name: { type: String, required: true }, // 时段名称，如"峰时"、"平时"、"谷时"
    startTime: { type: String, required: true }, // 开始时间 "HH:mm"
    endTime: { type: String, required: true },   // 结束时间 "HH:mm"
    pricePerKwh: { type: Number, required: true }, // 每度电价格
    daysOfWeek: [{ type: Number, min: 0, max: 6 }] // 适用星期几 (0=周日, 1=周一...)
  }],
  
  // 服务费
  serviceFee: {
    type: Number,
    default: 0, // 固定服务费
    minFee: { type: Number, default: 0 }, // 最低收费
    perKwhFee: { type: Number, default: 0 } // 每度电服务费
  },
  
  // 生效时间
  effectiveFrom: {
    type: Date,
    required: true
  },
  effectiveTo: {
    type: Date
  },
  
  isActive: {
    type: Boolean,
    default: true
  },
  
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Pricing', pricingSchema);