const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Order = require('../models/Order');

const userController = {
  // ==========================================
  // 用户相关接口 (前台)
  // ==========================================

  // 获取用户个人信息
  getProfile: async (req, res) => {
    try {
      const user = await User.findById(req.user.userId).select('-password');
      if (!user) {
        return res.status(404).json({ message: '用户不存在' });
      }

      res.json({
        success: true,
        data: {
          id: user._id,
          username: user.username,
          email: user.email,
          phone: user.phone,
          avatar: user.avatar || '/static/images/default-avatar.png',
          balance: user.balance,
          credit: user.credit,
          membership: user.membership,
          vehicles: user.vehicles,
          preferences: user.preferences,
          createdAt: user.createdAt
        }
      });
    } catch (error) {
      res.status(500).json({ message: '服务器错误', error: error.message });
    }
  },

  // 更新用户个人信息
  updateProfile: async (req, res) => {
    try {
      const { username, phone, avatar, preferences } = req.body;
      const updateData = {};

      if (username) updateData.username = username;
      if (phone) updateData.phone = phone;
      if (avatar) updateData.avatar = avatar;
      if (preferences) updateData.preferences = { ...req.user.preferences, ...preferences };

      const user = await User.findByIdAndUpdate(
        req.user.userId,
        updateData,
        { new: true, runValidators: true }
      ).select('-password');

      res.json({
        success: true,
        message: '更新成功',
        data: user
      });
    } catch (error) {
      res.status(500).json({ message: '服务器错误', error: error.message });
    }
  },

  // 修改密码
  changePassword: async (req, res) => {
    try {
      const { currentPassword, newPassword } = req.body;

      const user = await User.findById(req.user.userId);
      if (!user) {
        return res.status(404).json({ message: '用户不存在' });
      }

      const isMatch = await bcrypt.compare(currentPassword, user.password);
      if (!isMatch) {
        return res.status(400).json({ message: '当前密码错误' });
      }

      const hashedPassword = await bcrypt.hash(newPassword, 12);
      user.password = hashedPassword;
      await user.save();

      res.json({
        success: true,
        message: '密码修改成功'
      });
    } catch (error) {
      res.status(500).json({ message: '服务器错误', error: error.message });
    }
  },

  // 添加车辆
  addVehicle: async (req, res) => {
    try {
      const { make, model, year, batteryCapacity, licensePlate } = req.body;

      const user = await User.findById(req.user.userId);
      if (!user) {
        return res.status(404).json({ message: '用户不存在' });
      }

      if (user.vehicles.length >= 5) {
        return res.status(400).json({ message: '最多只能添加5辆车' });
      }

      // 如果是第一辆车，设为默认
      const isDefault = user.vehicles.length === 0;

      user.vehicles.push({
        make,
        model,
        year,
        batteryCapacity,
        licensePlate,
        isDefault
      });

      await user.save();

      res.status(201).json({
        success: true,
        message: '添加成功',
        data: user.vehicles
      });
    } catch (error) {
      res.status(500).json({ message: '服务器错误', error: error.message });
    }
  },

  // 删除车辆
  deleteVehicle: async (req, res) => {
    try {
      const { vehicleId } = req.params;

      const user = await User.findById(req.user.userId);
      if (!user) {
        return res.status(404).json({ message: '用户不存在' });
      }

      const vehicleIndex = user.vehicles.findIndex(
        v => v._id.toString() === vehicleId
      );

      if (vehicleIndex === -1) {
        return res.status(404).json({ message: '车辆不存在' });
      }

      user.vehicles.splice(vehicleIndex, 1);
      await user.save();

      res.json({
        success: true,
        message: '删除成功',
        data: user.vehicles
      });
    } catch (error) {
      res.status(500).json({ message: '服务器错误', error: error.message });
    }
  },

  // 设置默认车辆
  setDefaultVehicle: async (req, res) => {
    try {
      const { vehicleId } = req.body;

      const user = await User.findById(req.user.userId);
      if (!user) {
        return res.status(404).json({ message: '用户不存在' });
      }

      user.vehicles.forEach(v => {
        v.isDefault = v._id.toString() === vehicleId;
      });

      await user.save();

      res.json({
        success: true,
        message: '设置成功',
        data: user.vehicles
      });
    } catch (error) {
      res.status(500).json({ message: '服务器错误', error: error.message });
    }
  },

  // 获取用户充电记录
  getChargingHistory: async (req, res) => {
    try {
      const { page = 1, limit = 10 } = req.query;
      const skip = (page - 1) * limit;

      const orders = await Order.find({ userId: req.user.userId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit));

      const total = await Order.countDocuments({ userId: req.user.userId });

      res.json({
        success: true,
        data: {
          orders,
          pagination: {
            page: parseInt(page),
            limit: parseInt(limit),
            total,
            pages: Math.ceil(total / limit)
          }
        }
      });
    } catch (error) {
      res.status(500).json({ message: '服务器错误', error: error.message });
    }
  },

  // 充值余额
  rechargeBalance: async (req, res) => {
    try {
      const { amount, paymentMethod } = req.body;

      if (amount < parseFloat(process.env.MIN_RECHARGE_AMOUNT) || amount <= 0) {
        return res.status(400).json({
          message: `充值金额不能小于 ${process.env.MIN_RECHARGE_AMOUNT} 元`
        });
      }

      const user = await User.findById(req.user.userId);
      if (!user) {
        return res.status(404).json({ message: '用户不存在' });
      }

      // TODO: 调用支付接口创建订单
      // 这里模拟充值成功
      user.balance += amount;

      // 根据充值金额赠送积分
      const points = Math.floor(amount * parseInt(process.env.POINTS_PER_YUAN));
      user.credit += points;

      await user.save();

      res.json({
        success: true,
        message: '充值成功',
        data: {
          balance: user.balance,
          credit: user.credit,
          pointsEarned: points
        }
      });
    } catch (error) {
      res.status(500).json({ message: '服务器错误', error: error.message });
    }
  },

  // ==========================================
  // 管理员接口 (后台)
  // ==========================================

  // 获取所有用户列表 (管理员)
  getAllUsers: async (req, res) => {
    try {
      const {
        page = 1,
        limit = 20,
        keyword = '',
        role = '',
        membership = '',
        sortBy = 'createdAt',
        sortOrder = 'desc'
      } = req.query;

      const query = {};

      if (keyword) {
        query.$or = [
          { username: { $regex: keyword, $options: 'i' } },
          { email: { $regex: keyword, $options: 'i' } },
          { phone: { $regex: keyword, $options: 'i' } }
        ];
      }

      if (role) {
        query.role = role;
      }

      if (membership) {
        query['membership.level'] = membership;
      }

      const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };
      const skip = (page - 1) * limit;

      const [users, total] = await Promise.all([
        User.find(query)
          .select('-password')
          .sort(sort)
          .skip(skip)
          .limit(parseInt(limit)),
        User.countDocuments(query)
      ]);

      res.json({
        success: true,
        data: {
          users: users.map(user => ({
            id: user._id,
            username: user.username,
            email: user.email,
            phone: user.phone,
            role: user.role,
            balance: user.balance,
            credit: user.credit,
            membership: user.membership,
            vehicles: user.vehicles,
            createdAt: user.createdAt,
            lastLoginAt: user.lastLoginAt
          })),
          pagination: {
            page: parseInt(page),
            limit: parseInt(limit),
            total,
            pages: Math.ceil(total / limit)
          }
        }
      });
    } catch (error) {
      res.status(500).json({ message: '服务器错误', error: error.message });
    }
  },

  // 获取单个用户详情 (管理员)
  getUserById: async (req, res) => {
    try {
      const { id } = req.params;

      const user = await User.findById(id).select('-password');
      if (!user) {
        return res.status(404).json({ message: '用户不存在' });
      }

      // 获取用户订单统计
      const orderStats = await Order.aggregate([
        { $match: { userId: user._id } },
        {
          $group: {
            _id: null,
            totalOrders: { $sum: 1 },
            totalEnergy: { $sum: '$energy' },
            totalAmount: { $sum: '$amount' }
          }
        }
      ]);

      res.json({
        success: true,
        data: {
          user,
          orderStats: orderStats[0] || {
            totalOrders: 0,
            totalEnergy: 0,
            totalAmount: 0
          }
        }
      });
    } catch (error) {
      res.status(500).json({ message: '服务器错误', error: error.message });
    }
  },

  // 创建用户 (管理员)
  createUser: async (req, res) => {
    try {
      const { username, email, password, phone, role = 'user' } = req.body;

      const existingUser = await User.findOne({
        $or: [{ email }, { username }, { phone }]
      });

      if (existingUser) {
        return res.status(400).json({
          message: '用户名、邮箱或手机号已存在'
        });
      }

      const hashedPassword = await bcrypt.hash(password, 12);

      const user = new User({
        username,
        email,
        password: hashedPassword,
        phone,
        role,
        balance: parseFloat(process.env.NEW_USER_BALANCE) || 100
      });

      await user.save();

      res.status(201).json({
        success: true,
        message: '创建成功',
        data: {
          id: user._id,
          username: user.username,
          email: user.email,
          phone: user.phone,
          role: user.role
        }
      });
    } catch (error) {
      res.status(500).json({ message: '服务器错误', error: error.message });
    }
  },

  // 更新用户 (管理员)
  updateUser: async (req, res) => {
    try {
      const { id } = req.params;
      const { username, email, phone, role, balance, membership } = req.body;

      const updateData = {};
      if (username) updateData.username = username;
      if (email) updateData.email = email;
      if (phone) updateData.phone = phone;
      if (role) updateData.role = role;
      if (balance !== undefined) updateData.balance = balance;
      if (membership) updateData.membership = { ...membership };

      const user = await User.findByIdAndUpdate(
        id,
        updateData,
        { new: true, runValidators: true }
      ).select('-password');

      if (!user) {
        return res.status(404).json({ message: '用户不存在' });
      }

      res.json({
        success: true,
        message: '更新成功',
        data: user
      });
    } catch (error) {
      res.status(500).json({ message: '服务器错误', error: error.message });
    }
  },

  // 删除用户 (管理员)
  deleteUser: async (req, res) => {
    try {
      const { id } = req.params;

      const user = await User.findById(id);
      if (!user) {
        return res.status(404).json({ message: '用户不存在' });
      }

      // 不能删除管理员
      if (user.role === 'admin') {
        return res.status(400).json({ message: '不能删除管理员账户' });
      }

      await User.findByIdAndDelete(id);

      res.json({
        success: true,
        message: '删除成功'
      });
    } catch (error) {
      res.status(500).json({ message: '服务器错误', error: error.message });
    }
  },

  // 调整用户余额 (管理员)
  adjustBalance: async (req, res) => {
    try {
      const { id } = req.params;
      const { amount, type, reason } = req.body;

      const user = await User.findById(id);
      if (!user) {
        return res.status(404).json({ message: '用户不存在' });
      }

      if (type === 'add') {
        user.balance += amount;
      } else if (type === 'subtract') {
        if (user.balance < amount) {
          return res.status(400).json({ message: '余额不足' });
        }
        user.balance -= amount;
      } else {
        return res.status(400).json({ message: '操作类型无效' });
      }

      await user.save();

      res.json({
        success: true,
        message: '操作成功',
        data: {
          balance: user.balance
        }
      });
    } catch (error) {
      res.status(500).json({ message: '服务器错误', error: error.message });
    }
  },

  // 禁用/启用用户 (管理员)
  toggleUserStatus: async (req, res) => {
    try {
      const { id } = req.params;

      const user = await User.findById(id);
      if (!user) {
        return res.status(404).json({ message: '用户不存在' });
      }

      if (user.role === 'admin') {
        return res.status(400).json({ message: '不能禁用管理员账户' });
      }

      user.isActive = !user.isActive;
      await user.save();

      res.json({
        success: true,
        message: user.isActive ? '已启用' : '已禁用',
        data: { isActive: user.isActive }
      });
    } catch (error) {
      res.status(500).json({ message: '服务器错误', error: error.message });
    }
  },

  // 获取用户统计 (管理员)
  getUserStats: async (req, res) => {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const [
        totalUsers,
        newUsersToday,
        activeUsers,
        userGrowth,
        membershipDistribution,
        userSource
      ] = await Promise.all([
        User.countDocuments(),
        User.countDocuments({ createdAt: { $gte: today } }),
        User.countDocuments({ lastLoginAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } }),
        User.aggregate([
          {
            $group: {
              _id: {
                $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
              },
              count: { $sum: 1 }
            }
          },
          { $sort: { _id: -1 } },
          { $limit: 30 }
        ]),
        User.aggregate([
          { $group: { _id: '$membership.level', count: { $sum: 1 } } },
          { $sort: { count: -1 } }
        ]),
        User.aggregate([
          { $group: { _id: '$source', count: { $sum: 1 } } },
          { $sort: { count: -1 } }
        ])
      ]);

      res.json({
        success: true,
        data: {
          overview: {
            totalUsers,
            newUsersToday,
            activeUsers,
            activeRate: totalUsers > 0 ? ((activeUsers / totalUsers) * 100).toFixed(2) : 0
          },
          userGrowth,
          membershipDistribution: membershipDistribution.map(m => ({
            level: m._id || 'bronze',
            count: m.count
          })),
          userSource: userSource.map(s => ({
            source: s._id || 'unknown',
            count: s.count
          }))
        }
      });
    } catch (error) {
      res.status(500).json({ message: '服务器错误', error: error.message });
    }
  }
};

module.exports = userController;
