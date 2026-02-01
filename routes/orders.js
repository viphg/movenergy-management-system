const express = require('express');
const Order = require('../models/Order');
const Charger = require('../models/Charger');
const User = require('../models/User');
const { auth } = require('../middleware/auth');
const router = express.Router();

// 开始充电（扫码）
router.post('/start', auth, async (req, res) => {
  try {
    const { chargerId } = req.body;
    
    const charger = await Charger.findById(chargerId);
    if (!charger) {
      return res.status(404).json({ message: '充电桩不存在' });
    }

    if (charger.status !== 'available') {
      return res.status(400).json({ message: '充电桩不可用' });
    }

    // 创建充电订单
    const order = new Order({
      user: req.user._id,
      charger: chargerId,
      startTime: new Date(),
      status: 'charging'
    });

    await order.save();

    // 更新充电桩状态
    charger.status = 'charging';
    charger.lastHeartbeat = new Date();
    await charger.save();

    res.status(201).json({
      message: '充电开始',
      order,
      charger
    });
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 停止充电
router.post('/:orderId/stop', auth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.orderId)
      .populate('charger')
      .populate('user');

    if (!order) {
      return res.status(404).json({ message: '订单不存在' });
    }

    if (order.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: '无权限操作此订单' });
    }

    if (order.status !== 'charging') {
      return res.status(400).json({ message: '订单已完成或已取消' });
    }

    // 计算充电时长和费用
    const endTime = new Date();
    const duration = Math.round((endTime - order.startTime) / (1000 * 60)); // 分钟
    const chargeAmount = (duration * 0.5).toFixed(2); // 假设每分钟0.5kWh
    const cost = (chargeAmount * 1.2).toFixed(2); // 假设每度电1.2元

    // 更新订单
    order.endTime = endTime;
    order.duration = duration;
    order.chargeAmount = chargeAmount;
    order.cost = cost;
    order.status = 'completed';
    order.paymentStatus = 'paid';

    await order.save();

    // 更新充电桩状态
    const charger = await Charger.findById(order.charger._id);
    charger.status = 'available';
    charger.totalCharge += parseFloat(chargeAmount);
    await charger.save();

    // 扣除用户余额
    const user = await User.findById(req.user._id);
    user.balance -= parseFloat(cost);
    await user.save();

    res.json({
      message: '充电完成',
      order,
      finalBalance: user.balance
    });
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 获取用户充电记录
router.get('/history', auth, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .populate('charger', 'name location')
      .sort({ startTime: -1 });
    
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

module.exports = router;