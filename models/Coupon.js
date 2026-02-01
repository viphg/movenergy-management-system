const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true
  },
  description: String,
  
  // 优惠类型
  type: {
    type: String,
    enum: ['percentage', 'fixed_amount', 'free_service'],
    required: true
  },
  
  // 优惠值
  value: {
    type: Number,
    required: true // 百分比或固定金额
  },
  
  // 使用条件
  minAmount: {
    type: Number,
    default: 0 // 最低消费金额
  },
  maxDiscount: {
    type: Number // 最大优惠金额
  },
  
  // 有效期
  validFrom: {
    type: Date,
    required: true
  },
  validTo: {
    type: Date,
    required: true
  },
  
  // 使用限制
  usageLimit: {
    type: Number,
    default: 1 // 总使用次数限制
  },
  userLimit: {
    type: Number,
    default: 1 // 每用户使用次数限制
  },
  
  // 使用统计
  usedCount: {
    type: Number,
    default: 0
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

module.exports = mongoose.model('Coupon', couponSchema);