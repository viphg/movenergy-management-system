/**
 * 充电桩管理系统 - 主服务器文件
 * 
 * 该文件是整个系统的入口点，负责：
 * - 初始化Express应用
 * - 配置中间件
 * - 连接MongoDB数据库
 * - 设置API路由
 * - 配置Socket.IO实时通信
 * 
 * @author MOVENERGY开发团队
 * @version 1.0.0
 */

// 导入必要的依赖包
const express = require('express');           // Web应用框架
const mongoose = require('mongoose');         // MongoDB对象建模工具
const cors = require('cors');                 // 跨域资源共享中间件
const dotenv = require('dotenv');             // 环境变量加载工具
const http = require('http');                 // HTTP服务器
const socketIo = require('socket.io');        // 实时通信库

// 加载环境变量配置
dotenv.config();

// 创建Express应用实例和HTTP服务器
const app = express();
const server = http.createServer(app);

// 配置Socket.IO，允许跨域通信
const io = socketIo(server, {
  cors: {
    origin: "*",                    // 允许所有来源访问
    methods: ["GET", "POST"]        // 允许的HTTP方法
  }
});

// 配置中间件
app.use(cors({
  origin: '*'                       // 允许所有来源的跨域请求
}));
app.use(express.json());             // 解析JSON格式的请求体

// 连接MongoDB数据库
mongoose.connect(process.env.MONGODB_URI).then(() => {
  console.log('MongoDB连接成功');
}).catch((err) => {
  console.log('MongoDB连接失败（使用模拟数据）:', err.message);
  console.log('系统将使用模拟数据运行');
});

// 根路径路由 - 返回系统状态信息
app.get('/', (req, res) => {
  res.json({ 
    message: '充电桩管理系统API正在运行',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// 测试路由（无需认证）- 用于前端演示
app.get('/api/test/chargers', async (req, res) => {
  try {
    const Charger = require('./models/Charger');
    // 返回模拟数据用于前端演示
    const mockChargers = [
      {
        _id: '1',
        name: '充电桩 #001',
        location: 'A区-1楼停车场',
        status: 'available',         // 可用状态
        power: 0,                    // 当前功率
        currentCharge: 0,            // 当前充电量
        totalCharge: 125.5,          // 总充电量
        qrCode: 'CHARGER_001_QR'
      },
      {
        _id: '2', 
        name: '充电桩 #002',
        location: 'A区-1楼停车场',
        status: 'charging',          // 充电中状态
        power: 45.2,                // 当前功率
        currentCharge: 23.4,         // 当前充电量
        totalCharge: 98.2,           // 总充电量
        qrCode: 'CHARGER_002_QR'
      },
      {
        _id: '3',
        name: '充电桩 #003', 
        location: 'B区-2楼停车场',
        status: 'available',         // 可用状态
        power: 0,                    // 当前功率
        currentCharge: 0,            // 当前充电量
        totalCharge: 156.8,          // 总充电量
        qrCode: 'CHARGER_003_QR'
      }
    ];
    res.json(mockChargers);
  } catch (error) {
    res.status(500).json({ 
      message: '服务器错误', 
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// 挂载各个模块的API路由
app.use('/api/auth', require('./routes/auth'));        // 认证相关路由
app.use('/api/chargers', require('./routes/chargers')); // 充电桩管理路由
app.use('/api/orders', require('./routes/orders'));    // 订单管理路由
app.use('/api/devices', require('./routes/devices'));  // 设备管理路由
app.use('/api/dispatch', require('./routes/dispatch')); // 调度管理路由

// Socket.IO连接处理 - 实现实时通信功能
io.on('connection', (socket) => {
  console.log('用户连接:', socket.id);
  
  // 监听客户端断开连接事件
  socket.on('disconnect', () => {
    console.log('用户断开连接:', socket.id);
  });
});

// 启动服务器监听指定端口
const PORT = process.env.PORT || 5000;  // 从环境变量获取端口，默认5000
server.listen(PORT, '0.0.0.0', () => {
  console.log(`服务器运行在端口 ${PORT}`);
  console.log(`API基础URL: http://localhost:${PORT}`);
  console.log(`MongoDB连接: ${process.env.MONGODB_URI}`);
});