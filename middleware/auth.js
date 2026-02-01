const jwt = require('jsonwebtoken');
const User = require('../models/User');

const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ 
        success: false,
        message: '访问被拒绝，需要登录',
        code: 'TOKEN_REQUIRED'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId).select('-password');
    
    if (!user) {
      return res.status(401).json({ 
        success: false,
        message: '用户不存在或已删除',
        code: 'USER_NOT_FOUND'
      });
    }

    req.user = decoded;
    req.userDetails = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        success: false,
        message: '登录已过期，请重新登录',
        code: 'TOKEN_EXPIRED'
      });
    }
    
    res.status(401).json({ 
      success: false,
      message: '无效的访问令牌',
      code: 'INVALID_TOKEN'
    });
  }
};

const adminAuth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ 
        success: false,
        message: '访问被拒绝，需要登录',
        code: 'TOKEN_REQUIRED'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId).select('-password');
    
    if (!user) {
      return res.status(401).json({ 
        success: false,
        message: '用户不存在或已删除',
        code: 'USER_NOT_FOUND'
      });
    }

    if (user.role !== 'admin') {
      return res.status(403).json({ 
        success: false,
        message: '访问被拒绝，需要管理员权限',
        code: 'INSUFFICIENT_PERMISSIONS'
      });
    }

    req.user = decoded;
    req.userDetails = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        success: false,
        message: '登录已过期，请重新登录',
        code: 'TOKEN_EXPIRED'
      });
    }
    
    res.status(401).json({ 
      success: false,
      message: '无效的访问令牌',
      code: 'INVALID_TOKEN'
    });
  }
};

module.exports = { auth, adminAuth };
