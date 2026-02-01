# MOVENERGY 能源管理系统 - 低成本阿里云部署指南

## 概述

本文档介绍如何以最低成本部署 MOVENERGY 能源管理系统到阿里云平台。

## 推荐的经济型配置

### 方案一：学生优惠套餐（最经济）
- **适用人群**: 在校学生
- **规格**: 2核4GB ECS实例
- **费用**: 约 ¥9.5元/月（首年优惠价）
- **链接**: 阿里云学生专享计划

### 方案二：抢占式实例（性价比最高）
- **规格**: 2核4GB 抢占式实例
- **费用**: 约 ¥40-80元/月
- **优点**: 成本低，性能满足需求
- **缺点**: 可能被回收（概率较低，适合非关键应用）

### 方案三：按量付费入门配置
- **规格**: 2核4GB ECS实例
- **费用**: 约 ¥9-20元/月（根据实际使用）
- **优点**: 稳定可靠，按需付费

## 优化的部署配置

### 1. 优化的 docker-compose.yml

```yaml
version: '3.8'

services:
  # MongoDB数据库（轻量级配置）
  mongodb:
    image: mongo:5.0
    container_name: movenergy-mongodb
    restart: always
    volumes:
      - /opt/movenergy/mongodb/data:/data/db
    environment:
      - MONGO_INITDB_ROOT_USERNAME=${MONGO_USERNAME:-admin}
      - MONGO_INITDB_ROOT_PASSWORD=${MONGO_PASSWORD:-password}
    networks:
      - movenergy-network
    # 限制内存使用，优化性能
    deploy:
      resources:
        limits:
          memory: 800M
        reservations:
          memory: 512M
    # MongoDB 优化参数
    command: ["--wiredTigerCacheSizeGB", "0.5"]

  # 后端API服务（轻量级配置）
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
    # 限制内存使用
    deploy:
      resources:
        limits:
          memory: 512M
        reservations:
          memory: 256M
    command: >
      sh -c "
        npm install &&
        node scripts/init-database.js &&
        node server.js
      "

  # 前端服务（使用精简版nginx）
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
    # 限制内存使用
    deploy:
      resources:
        limits:
          memory: 128M
        reservations:
          memory: 64M

volumes:
  mongodb_data:

networks:
  movenergy-network:
    driver: bridge
```

### 2. 轻量级 nginx 配置 (frontend/nginx-light.conf)

```nginx
events {
    worker_connections 512;
}

http {
    include       /etc/nginx/mime.types;
    default_type  application/octet-stream;

    # 日志格式
    log_format  main  '$remote_addr - $remote_user [$time_local] "$request" '
                      '$status $body_bytes_sent "$http_referer" '
                      '"$http_user_agent" "$http_x_forwarded_for"';

    access_log  /var/log/nginx/access.log  main;

    sendfile        on;
    
    # 代理设置
    upstream backend {
        server backend:5000;
    }

    server {
        listen       80;
        server_name  localhost;

        # Gzip压缩
        gzip on;
        gzip_vary on;
        gzip_min_length 512;
        gzip_types text/plain text/css application/json application/javascript text/xml application/xml;

        # 静态文件
        location / {
            root   /usr/share/nginx/html;
            index  index.html index.htm;
            try_files $uri $uri/ /index.html;
            
            # 添加缓存
            expires 1m;
            add_header Cache-Control "public";
        }

        # API请求代理到后端
        location /api/ {
            proxy_pass http://backend/;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection 'upgrade';
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            proxy_cache_bypass $http_upgrade;
        }

        error_page  500 502 503 504  /50x.html;
        location = /50x.html {
            root   /usr/share/nginx/html;
        }
    }
}
```

### 3. 优化的 Dockerfile (轻量级版本)

```dockerfile
# 使用更小的基础镜像
FROM node:18-alpine

# 安装必要的依赖
RUN apk add --no-cache dumb-init

# 设置工作目录
WORKDIR /app

# 复制package.json和安装依赖
COPY package*.json ./
RUN npm ci --only=production && npm cache clean --force

# 复制应用源代码
COPY . .

# 使用 dumb-init 作为入口点
ENTRYPOINT ["dumb-init"]

# 暴露端口
EXPOSE 5000

# 启动应用
CMD ["node", "server.js"]
```

## 阿里云成本优化建议

### 1. 选择合适的地域
- **华北1(青岛)**: 价格相对较低
- **华东1(杭州)**: 稳定可靠，价格适中
- **华南1(深圳)**: 南方用户访问速度快

### 2. 网络配置优化
- **按流量计费**: 如果访问量较小，选择按流量计费
- **固定带宽**: 如果访问较稳定，选择固定带宽（1-5Mbps即可）

### 3. 存储优化
- **系统盘**: 40-60GB SSD云盘足够
- **数据备份**: 定期备份，避免数据丢失

### 4. 监控和优化
- 设置云监控报警
- 根据实际使用情况调整配置

## 部署成本估算

| 配置 | 月费用 | 说明 |
|------|--------|------|
| 学生套餐(2核4GB) | ¥9.5 | 首年优惠，续费约¥119 |
| 抢占式实例(2核4GB) | ¥40-80 | 性价比最高 |
| 按量付费(2核4GB) | ¥9-20 | 按实际使用计费 |

## 部署脚本 (cost-effective-deploy.sh)

```bash
#!/bin/bash

# MOVENERGY 低成本阿里云部署脚本
# 针对低配置服务器优化

set -e

echo "💰 开始低成本部署 MOVENERGY 能源管理系统..."

# 检查系统资源
echo "📊 检查系统资源..."
MEM_TOTAL=$(free -m | awk 'NR==2{print $2}')
echo "内存总量: ${MEM_TOTAL}MB"

if [ $MEM_TOTAL -lt 3072 ]; then
    echo "⚠️  警告: 内存小于3GB，MongoDB可能运行不稳定"
    echo "💡 建议: 使用2核4GB配置"
fi

# 检查Docker
if ! command -v docker &> /dev/null; then
    echo "❌ Docker 未安装"
    exit 1
fi

# 检查环境文件
if [ ! -f ".env" ]; then
    echo "❌ .env 文件不存在"
    exit 1
fi

echo "🚀 开始部署..."
docker-compose -f docker-compose.yml up -d --build

echo "⏳ 等待服务启动..."
sleep 30

# 检查服务状态
echo "🔍 检查服务状态..."
docker-compose ps

echo ""
echo "✅ 部署完成！"
echo ""
echo "💡 资源优化提示:"
echo "   - 监控内存使用情况"
echo "   - 定期清理日志文件"
echo "   - 根据访问量调整配置"
echo ""
```

## 成本节省技巧

1. **选择合适的时间部署**: 避开高峰期，减少竞争
2. **定期监控资源使用**: 避免不必要的资源浪费
3. **使用弹性伸缩**: 根据负载自动调整
4. **合理设置备份策略**: 避免过度备份

## 总结

虽然阿里云免费服务器无法满足系统需求，但通过使用学生优惠、抢占式实例或按量付费，您可以以每月不到100元的成本运行完整的能源管理系统。推荐使用抢占式实例，这是最具性价比的选择。

---

**注意**: 请根据您的实际预算和需求选择合适的配置方案。