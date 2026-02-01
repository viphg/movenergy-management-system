# 充电桩管理系统 - 快速启动指南

## 🔧 系统检查清单

在启动系统之前，请确保：

1. **Node.js 已安装** 
   - 打开命令提示符，输入：`node --version`
   - 应该显示 v14.0.0 或更高版本

2. **MongoDB 已安装并运行**（可选，如不连接数据库会显示警告但不影响演示）

## 🚀 启动步骤

### 方法一：一键启动（推荐）

1. 双击运行 `start.bat` 文件
2. 等待所有服务启动完成
3. 在浏览器中访问 http://localhost:3000

### 方法二：手动启动

#### 步骤1：启动后端服务器
```bash
# 打开命令提示符，进入项目目录
cd D:\OPENPROJECT

# 启动后端服务
node server.js

# 应该看到：
# MongoDB连接成功（如果MongoDB已启动）
# 服务器运行在端口 5000
```

#### 步骤2：启动充电桩模拟器（新命令提示符窗口）
```bash
cd D:\OPENPROJECT\charger-simulator

# 首次运行需要安装依赖
npm install

# 启动模拟器
node simulator.js

# 应该看到：
# 充电桩模拟器已启动
# 充电桩 #001 连接到服务器
# ...
```

#### 步骤3：启动前端应用（新命令提示符窗口）
```bash
cd D:\OPENPROJECT\frontend

# 首次运行需要安装依赖
npm install

# 启动前端开发服务器
npm start

# 应该自动打开浏览器到 http://localhost:3000
```

## 🔍 故障排除

### 问题1：前端无法访问 http://localhost:3000

**检查方法：**
1. 确认 `npm start` 命令成功运行
2. 查看是否显示 "Starting the development server"
3. 检查端口3000是否被其他程序占用

**解决方案：**
```bash
# 查看端口占用
netstat -ano | findstr :3000

# 如果被占用，终止进程
taskkill /PID <进程ID> /F

# 或者使用不同端口
set PORT=3001 && npm start
```

### 问题2：后端连接失败

**检查方法：**
1. 访问 http://localhost:5000
2. 应该看到：{"message": "充电桩管理系统API正在运行"}

**解决方案：**
- 确保没有其他程序占用5000端口
- 检查防火墙设置

### 问题3：依赖安装失败

**解决方案：**
```bash
# 清理npm缓存
npm cache clean --force

# 删除node_modules后重新安装
rmdir /s node_modules
npm install
```

### 问题4：MongoDB连接失败

这不会影响系统演示，所有模拟数据都可以正常工作。

## 📱 访问地址

- **前端应用**: http://localhost:3000
- **后端API**: http://localhost:5000
- **API测试**: http://localhost:5000/api/chargers

## 👤 演示账户

系统创建时包含以下测试账户：
- **管理员**: admin / 123456
- **普通用户**: user / 123456

## 🎯 功能演示

1. **用户登录** - 使用测试账户登录
2. **查看仪表板** - 实时数据监控
3. **充电站管理** - 查看和操作充电桩
4. **管理后台** - 系统管理功能（需管理员账户）

---

如果仍然无法启动，请：
1. 检查Node.js版本：`node --version`
2. 检查npm版本：`npm --version`
3. 提供具体的错误信息