# 动电能源移动端

React Native 移动端应用，支持 Android 和 iOS。

## 功能特性

- 用户登录认证
- 首页数据概览
- 设备列表管理
- 调度任务管理
- 发起机器人调度

## 快速开始

### 环境要求

- Node.js 18+
- npm 或 yarn
- Expo CLI: `npm install -g expo-cli`

### 安装依赖

```bash
cd mobile
npm install
```

### 运行项目

```bash
# 启动开发服务器
npm start

# Android 模拟器
npm run android

# iOS 模拟器 (需要 macOS)
npm run ios
```

### 使用手机测试

1. 安装 Expo Go app (Android / iOS)
2. 确保手机和电脑在同一网络
3. 扫描终端显示的二维码

## 项目结构

```
mobile/
├── App.js                    # 应用入口
├── app.json                  # Expo 配置
├── package.json              # 依赖配置
├── babel.config.js           # Babel 配置
└── src/
    ├── navigation/           # 导航配置
    ├── screens/              # 页面组件
    ├── services/             # API 服务
    └── utils/                # 工具函数
```

## API 配置

修改 `src/services/api.js` 中的 `API_BASE_URL` 为你的后端地址:

```javascript
const API_BASE_URL = 'http://你的服务器IP:5000/api';
```

## 测试账号

- 管理员: admin / 123456
- 普通用户: user / 123456
