# 充电桩管理系统

一个基于物联网的智能充电桩管理系统，支持实时监控、用户管理、计费结算、智能运维等功能。

## 🚀 功能特性

### 核心功能
- **用户注册登录** - 支持多角色用户系统（用户/管理员）
- **扫码充电** - 用户扫码快速启动充电
- **实时监控** - 充电桩状态、功率、温度等实时数据监控
- **充电管理** - 充电历史记录、费用结算

### 高级功能
- **数字看板** - 实时监控电流、电压、温控状态及故障信息
- **计费策略** - 支持分时电价、服务费等自定义计费策略
- **支付集成** - 支持微信、支付宝等主流支付渠道
- **会员系统** - 多级会员等级管理，积分累计
- **优惠券系统** - 灵活的优惠券发放和管理
- **预约充电** - 智能预约充电服务
- **智能运维** - 远程诊断、OTA升级、故障预警

### 管理功能
- **充电桩管理** - 添加、删除、监控充电桩
- **故障处理** - 实时告警、工单流转
- **数据分析** - 充电数据统计和报表
- **远程控制** - 充电桩远程重启、参数调整

## 🏗️ 技术架构

### 后端技术栈
- **运行环境**: Node.js
- **Web框架**: Express.js
- **数据库**: MongoDB
- **认证**: JWT
- **实时通信**: Socket.IO
- **文档生成**: Swagger

### 前端技术栈
- **框架**: React 18
- **路由**: React Router
- **状态管理**: Context API
- **UI框架**: Tailwind CSS
- **图标**: Lucide React
- **图表**: Recharts

### 模拟器
- **充电桩模拟**: Node.js + Socket.IO
- **实时数据模拟**: 电流、电压、温度、功率等

## 📁 项目结构

```
D:\OPENPROJECT\
├── backend/                 # 后端API服务
│   ├── models/             # 数据模型
│   ├── routes/             # API路由
│   ├── controllers/        # 控制器
│   ├── middleware/         # 中间件
│   └── server.js          # 服务器入口
├── frontend/               # 前端React应用
│   ├── src/
│   │   ├── components/     # 组件
│   │   ├── pages/         # 页面
│   │   ├── contexts/      # 上下文
│   │   └── App.js         # 应用入口
│   └── package.json
├── charger-simulator/      # 充电桩模拟器
│   ├── simulator.js       # 模拟器主程序
│   └── package.json
├── models/                 # 数据模型文件
├── routes/                 # API路由文件
├── controllers/            # 控制器文件
├── middleware/             # 中间件文件
├── server.js              # 服务器启动文件
├── start-system.js        # 一键启动脚本
├── .env                   # 环境配置
└── README.md              # 项目说明
```

## 🚀 快速开始

### 环境要求
- Node.js >= 14.0.0
- MongoDB >= 4.0
- npm >= 6.0

### 安装依赖

```bash
# 进入项目目录
cd D:\OPENPROJECT

# 安装后端依赖
npm install

# 安装充电桩模拟器依赖
cd charger-simulator
npm install
cd ..

# 安装前端依赖
cd frontend
npm install
cd ..
```

### 环境配置

1. 配置 `.env` 文件：
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/charging_station
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRE=7d
```

2. 启动MongoDB服务

### 启动系统

**方式一：一键启动**
```bash
node start-system.js
```

**方式二：分别启动**
```bash
# 启动后端服务
node server.js

# 启动充电桩模拟器（新终端）
cd charger-simulator
node simulator.js

# 启动前端应用（新终端）
cd frontend
npm start
```

### 访问地址
- 前端应用: http://localhost:3000
- 后端API: http://localhost:5000
- API文档: http://localhost:5000/api-docs

## 📊 主要页面

### 用户界面
- **登录页面** (`/login`) - 用户登录
- **注册页面** (`/register`) - 新用户注册
- **仪表板** (`/dashboard`) - 数据概览和快速操作
- **充电站点** (`/stations`) - 查看和选择充电桩
- **个人中心** (`/profile`) - 个人信息管理

### 管理界面
- **管理后台** (`/admin`) - 充电桩管理、故障处理
- **实时监控** - 充电桩状态实时监控
- **智能运维** - 远程诊断、OTA升级

## 🔧 API接口

### 认证接口
- `POST /api/auth/login` - 用户登录
- `POST /api/auth/register` - 用户注册

### 充电桩接口
- `GET /api/chargers` - 获取充电桩列表
- `POST /api/chargers` - 添加充电桩（管理员）
- `PUT /api/chargers/:id` - 更新充电桩（管理员）
- `DELETE /api/chargers/:id` - 删除充电桩（管理员）

### 订单接口
- `POST /api/orders/start` - 开始充电
- `POST /api/orders/:orderId/stop` - 停止充电
- `GET /api/orders/history` - 获取充电历史

## 🎨 设计特色

### 现代化设计
- 采用国际主流能源管理平台设计风格
- 简洁优雅的用户界面
- 响应式设计，支持多设备访问
- 流畅的动画和交互效果

### 实时监控
- WebSocket实时数据推送
- 充电桩状态实时更新
- 告警信息即时通知
- 数据可视化图表展示

## 🔐 安全特性

- JWT令牌认证
- 密码加密存储
- 角色权限控制
- API接口防护
- 数据传输加密

## 📱 功能演示

### 用户端
1. 注册登录账户
2. 查看附近充电桩
3. 扫码开始充电
4. 实时查看充电状态
5. 支付充电费用
6. 查看充电历史

### 管理端
1. 添加/管理充电桩
2. 实时监控充电状态
3. 处理故障告警
4. 配置计费策略
5. 查看运营数据
6. 远程设备维护

## 🔄 部署指南

### 开发环境
按照上述快速开始步骤即可启动开发环境

### 生产环境
1. 配置生产环境变量
2. 使用PM2管理Node.js进程
3. 配置Nginx反向代理
4. 设置SSL证书
5. 配置域名解析

## 🤝 贡献指南

1. Fork 项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开 Pull Request

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情

## 📞 技术支持

如需技术支持或有任何问题，请：
1. 查看项目文档
2. 提交Issue
3. 联系开发团队

---

**充电桩管理系统** - 让充电更智能，让管理更高效！