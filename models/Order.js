const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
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
  startTime: {
    type: Date,
    default: Date.now
  },
  endTime: {
    type: Date
  },
  duration: {
    type: Number // 充电时长(分钟)
  },
  chargeAmount: {
    type: Number // 充电量(kWh)
  },
  cost: {
    type: Number // 费用
  },
  status: {
    type: String,
    enum: ['charging', 'completed', 'cancelled'],
    default: 'charging'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed'],
    default: 'pending'
  }
});

module.exports = mongoose.model('Order', orderSchema);