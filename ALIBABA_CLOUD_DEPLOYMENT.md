# MOVENERGY 能源管理系统 - 阿里云部署指南

## 概述

本文档详细介绍如何将 MOVENERGY 能源管理系统部署到阿里云平台上。

## 阿里云服务准备

### 1. 云服务器 ECS 配置

#### 推荐配置
- **实例规格**: ecs.t6-c1m2.large (2核4GB) 或更高
- **操作系统**: Ubuntu 20.04 LTS 64位 或 CentOS 7.6 64位
- **带宽**: 至少 5Mbps（根据预期访问量调整）
- **地域**: 选择靠近用户群体的地域（如华北1(青岛)、华东1(杭州)等）

#### 创建步骤
1. 登录阿里云控制台
2. 进入 ECS 控制台
3. 点击"创建实例"
4. 选择按量付费或包年包月（测试可选按量付费）
5. 选择推荐配置
6. 选择镜像（Ubuntu 20.04 或 CentOS 7.6）
7. 设置安全组规则（见下文）
8. 设置登录密码或SSH密钥
9. 确认配置并创建实例

### 2. 安全组配置

必须开放以下端口：

| 端口 | 协议 | 授权对象 | 用途 |
|------|------|----------|------|
| 22 | TCP | 0.0.0.0/0 | SSH远程管理（生产环境建议限制IP） |
| 80 | TCP | 0.0.0.0/0 | HTTP访问 |
| 443 | TCP | 0.0.0.0/0 | HTTPS访问 |
| 5000 | TCP | 0.0.0.0/0 | API访问（调试用，生产环境可限制） |

### 3. 域名备案（中国大陆地区）

如需在中国大陆访问，需要进行ICP备案：
1. 购买域名
2. 在阿里云控制台提交备案申请
3. 等待审核通过（通常需要1-2周）

## 服务器环境搭建

### 1. 连接到服务器

```bash
# SSH连接到服务器
ssh root@your-server-ip

# 如使用密钥文件
ssh -i your-key.pem root@your-server-ip
```

### 2. 安装 Docker 和 Docker Compose

**Ubuntu 系统：**

```bash
# 更新包索引
sudo apt update

# 安装必要包
sudo apt install -y apt-transport-https ca-certificates curl gnupg lsb-release

# 添加 Docker 官方 GPG 密钥
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /usr/share/keyrings/docker-archive-keyring.gpg

# 设置稳定版仓库
echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/docker-archive-keyring.gpg] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# 安装 Docker Engine
sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io

# 安装 Docker Compose 插件
sudo apt install -y docker-compose-plugin

# 启动 Docker 并设置开机自启
sudo systemctl start docker
sudo systemctl enable docker

# 将当前用户添加到 docker 组
sudo usermod -aG docker $USER
```

**CentOS 系统：**

```bash
# 安装 Docker
sudo yum install -y yum-utils
sudo yum-config-manager --add-repo https://download.docker.com/linux/centos/docker-ce.repo
sudo yum install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin

# 启动 Docker 并设置开机自启
sudo systemctl start docker
sudo systemctl enable docker

# 将当前用户添加到 docker 组
sudo usermod -aG docker $USER
```

### 3. 验证安装

```bash
docker --version
docker-compose --version
```

## 阿里云特定部署配置

### 1. 创建阿里云部署专用 docker-compose 配置

创建 `docker-compose.aliyun.yml`：

```yaml
version: '3.8'

services:
  # MongoDB数据库（建议使用阿里云MongoDB服务）
  mongodb:
    image: mongo:5.0
    container_name: movenergy-mongodb
    restart: always
    ports:
      - "27017:27017"
    volumes:
      - /opt/movenergy/mongodb/data:/data/db
    environment:
      - MONGO_INITDB_ROOT_USERNAME=${MONGO_USERNAME:-admin}
      - MONGO_INITDB_ROOT_PASSWORD=${MONGO_PASSWORD:-password}
    networks:
      - movenergy-network
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"

  # 后端API服务
  backend:
    build:
      context: .
      dockerfile: Dockerfile
    container_name: movenergy-backend
    restart: always
    ports:
      - "5000:5000"
    depends_on:
      - mongodb
    environment:
      - NODE_ENV=production
      - MONGODB_URI=mongodb://${MONGO_USERNAME:-admin}:${MONGO_PASSWORD:-password}@mongodb:27017/movenergy?authSource=admin
      - JWT_SECRET=${JWT_SECRET:-your_production_jwt_secret_key_here}
      - PORT=5000
    networks:
      - movenergy-network
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"
    command: >
      sh -c "
        npm install &&
        node scripts/init-database.js &&
        node server.js
      "

  # 前端服务
  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    container_name: movenergy-frontend
    restart: always
    ports:
      - "80:80"
    depends_on:
      - backend
    environment:
      - REACT_APP_API_URL=http://${SERVER_IP:-localhost}:5000
    networks:
      - movenergy-network
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"

  # 充电桩模拟器服务
  simulator:
    build:
      context: .
      dockerfile: Dockerfile
    container_name: movenergy-simulator
    restart: always
    depends_on:
      - backend
    working_dir: /app/charger-simulator
    command: node simulator.js
    networks:
      - movenergy-network
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"

volumes:
  mongodb_data:
    driver: local

networks:
  movenergy-network:
    driver: bridge
```

### 2. 阿里云环境变量配置

创建 `.env.aliyun` 文件：

```bash
# 阿里云生产环境配置
NODE_ENV=production
SERVER_IP=your-server-ip-or-domain

# 数据库配置
MONGO_USERNAME=your_mongo_username
MONGO_PASSWORD=your_secure_mongo_password

# JWT 认证配置
JWT_SECRET=your_very_secure_jwt_secret_key_here_must_be_at_least_32_characters_long

# 服务器配置
PORT=5000
API_BASE_URL=http://your-server-ip-or-domain:5000/api

# CORS 配置
CORS_ORIGIN=http://your-server-ip-or-domain,https://your-server-ip-or-domain,http://localhost:3000

# 管理员账户配置
ADMIN_USERNAME=your_admin_username
ADMIN_PASSWORD=your_secure_admin_password
```

### 3. 阿里云部署脚本

创建 `deploy-aliyun.sh`：

```bash
#!/bin/bash

# MOVENERGY 阿里云部署脚本
# 用于自动化部署能源管理系统到阿里云服务器

set -e  # 遇到错误时停止执行

echo "🚀 开始部署 MOVENERGY 能源管理系统到阿里云..."

# 检查是否以 root 权限运行
if [[ $EUID -eq 0 ]]; then
   echo "⚠️  警告: 不建议以 root 用户运行此脚本"
   echo "💡 建议使用普通用户运行，并确保该用户在 docker 组中"
fi

# 检查是否安装了Docker
if ! command -v docker &> /dev/null; then
    echo "❌ Docker 未安装，请先安装 Docker"
    exit 1
fi

# 检查是否安装了Docker Compose
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose 未安装，请先安装 Docker Compose Plugin"
    exit 1
fi

echo "✅ 环境检查完成"

# 检查 .env.aliyun 文件是否存在
if [ ! -f ".env.aliyun" ]; then
    echo "❌ .env.aliyun 文件不存在，请先创建该文件"
    echo "💡 参考 .env.aliyun.example 创建配置文件"
    exit 1
fi

# 复制环境配置
cp .env.aliyun .env

echo "🔨 构建并启动服务..."
docker-compose -f docker-compose.aliyun.yml up -d --build

echo "⏳ 等待服务启动..."
sleep 20

# 检查服务状态
echo "🔍 检查服务状态..."
docker-compose -f docker-compose.aliyun.yml ps

# 显示日志
echo "📄 最近的日志："
docker-compose -f docker-compose.aliyun.yml logs --tail=20

# 获取服务器公网IP
PUBLIC_IP=$(curl -s http://whatismyip.akamai.com/)
echo ""
echo "🎉 部署完成！"
echo ""
echo "🌐 访问地址:"
echo "   前端应用: http://$PUBLIC_IP"
echo "   后端API: http://$PUBLIC_IP:5000"
echo "   数据库: MongoDB 运行在内部端口 27017"
echo ""
echo "🔐 登录信息:"
echo "   管理员: admin / 123456 (请在首次登录后立即修改密码)"
echo "   普通用户: user / 123456"
echo "   测试用户: test / 123456"
echo ""
echo "🔧 常用命令:"
echo "   查看服务状态: docker-compose -f docker-compose.aliyun.yml ps"
echo "   查看服务日志: docker-compose -f docker-compose.aliyun.yml logs"
echo "   停止服务: docker-compose -f docker-compose.aliyun.yml down"
echo "   重启服务: docker-compose -f docker-compose.aliyun.yml restart"
echo ""
echo "📝 阿里云注意事项:"
echo "   1. 确保安全组规则已正确配置"
echo "   2. 生产环境中请务必修改默认密码和密钥"
echo "   3. 建议使用阿里云 MongoDB 服务替代容器化数据库"
echo "   4. 考虑使用阿里云 SLB 服务实现负载均衡"
echo "   5. 定期备份数据库数据"
echo ""

# 提示配置域名和SSL
echo "💡 建议配置:"
echo "   1. 绑定域名到服务器IP"
echo "   2. 配置 SSL 证书实现 HTTPS 访问"
echo "   3. 设置自动备份策略"