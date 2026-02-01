const express = require('express');
const Charger = require('../models/Charger');
const { auth, adminAuth } = require('../middleware/auth');
const router = express.Router();

// 获取所有充电桩（用户）
router.get('/', auth, async (req, res) => {
  try {
    const chargers = await Charger.find();
    res.json(chargers);
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 添加充电桩（管理员）
router.post('/', adminAuth, async (req, res) => {
  try {
    const { name, location, power } = req.body;
    
    const charger = new Charger({
      name,
      location,
      power,
      qrCode: `CHARGER_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    });

    await charger.save();
    res.status(201).json({ message: '充电桩添加成功', charger });
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 更新充电桩状态（管理员）
router.put('/:id', adminAuth, async (req, res) => {
  try {
    const { status, location, power } = req.body;
    
    const charger = await Charger.findByIdAndUpdate(
      req.params.id,
      { status, location, power },
      { new: true }
    );

    if (!charger) {
      return res.status(404).json({ message: '充电桩不存在' });
    }

    res.json({ message: '充电桩更新成功', charger });
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 删除充电桩（管理员）
router.delete('/:id', adminAuth, async (req, res) => {
  try {
    const charger = await Charger.findByIdAndDelete(req.params.id);
    
    if (!charger) {
      return res.status(404).json({ message: '充电桩不存在' });
    }

    res.json({ message: '充电桩删除成功' });
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

module.exports = router;