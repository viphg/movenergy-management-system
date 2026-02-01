const User = require('../models/User');

const admin = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: '用户不存在',
        code: 'USER_NOT_FOUND'
      });
    }

    if (user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: '需要管理员权限',
        code: 'ADMIN_REQUIRED'
      });
    }

    next();
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '权限验证失败',
      error: error.message
    });
  }
};

module.exports = admin;
