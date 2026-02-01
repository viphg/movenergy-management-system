# 充电桩管理系统

一个基于Node.js和React的物联网充电桩管理系统，支持用户扫码充电和管理员后台管理。

## 项目结构

```
charging-station-system/
├── backend/           # 后端API服务
├── frontend/          # 前端用户界面
├── charger-simulator/ # 充电桩模拟器
└── docs/             # 项目文档
```

## 功能特性

- 🔐 用户注册登录和权限管理
- 📱 用户扫码充电功能
- ⚡ 充电桩实时状态监控
- 🎛️ 管理员后台管理界面
- 📊 充电记录和统计
- 🔄 WebSocket实时通信

## 技术栈

- **后端**: Node.js + Express + MongoDB + JWT
- **前端**: React + TypeScript + Tailwind CSS
- **实时通信**: Socket.IO
- **数据库**: MongoDB
- **认证**: JWT

## 快速开始

1. 安装依赖
2. 配置环境变量
3. 启动后端服务
4. 启动前端应用
5. 运行充电桩模拟器

## 开发指南

详细开发文档请参考 `docs/` 目录。