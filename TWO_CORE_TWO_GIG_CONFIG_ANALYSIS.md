# MOVENERGY 能源管理系统 - 2核2G优化部署配置

## 优化的 docker-compose.yml

```yaml
version: '3.8'

services:
  # MongoDB数据库（内存优化配置）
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
    # 严格限制内存使用
    deploy:
      resources:
        limits:
          memory: 900M  # 严格控制在900MB以内
        reservations:
          memory: 768M
    # MongoDB 优化参数，减少内存使用
    command: [
      "--wiredTigerCacheSizeGB", "0.6",  # 减少缓存大小
      "--setParameter", "internalQueryMaxBlockingSortMemoryUsageBytes=10485760"  # 限制排序内存
    ]

  # 后端API服务（轻量级配置）
  backend:
    build:
      context: .
      dockerfile: Dockerfile.light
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
      - NODE_OPTIONS="--max-old-space-size=384"  # 限制Node.js内存使用
    networks:
      - movenergy-network
    # 限制内存使用
    deploy:
      resources:
        limits:
          memory: 400M
        reservations:
          memory: 300M
    command: >
      sh -c "
        npm install --production &&
        node scripts/init-database.js &&
        node server.js
      "

  # 前端服务（最小化配置）
  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile.nginx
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
          memory: 100M
        reservations:
          memory: 64M

volumes:
  mongodb_data:

networks:
  movenergy-network:
    driver: bridge
```

## 轻量级 Dockerfile (Dockerfile.light)

```dockerfile
# 使用更小的基础镜像
FROM node:18-alpine

# 安装必要的依赖
RUN apk add --no-cache dumb-init

# 设置工作目录
WORKDIR /app

# 复制package.json和安装依赖（生产环境）
COPY package*.json ./
RUN npm ci --only=production --quiet && npm cache clean --force

# 复制应用源代码
COPY . .

# 创建非root用户运行应用
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nextjs -u 1001

# 更改文件所有权
RUN chown -R nextjs:nodejs /app
USER nextjs

# 暴露端口
EXPOSE 5000

# 启动应用
CMD ["node", "--max-old-space-size=384", "server.js"]
```

## 轻量级Nginx配置 (frontend/Dockerfile.nginx)

```dockerfile
FROM nginx:alpine

# 使用更小的alpine镜像
COPY build /usr/share/nginx/html

# 复制优化的nginx配置
COPY nginx-light.conf /etc/nginx/nginx.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

## 系统级优化配置

### 1. Swap空间配置
```bash
# 创建512MB swap空间（在2GB内存情况下）
sudo fallocate -l 512M /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile

# 永久添加到fstab
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

### 2. 系统监控脚本 (monitor.sh)
```bash
#!/bin/bash

# 监控脚本，当内存使用超过85%时发送警告
while true; do
    MEM_USAGE=$(free | awk 'NR==2{printf "%.2f", $3/$2 * 100}')
    if (( $(echo "$MEM_USAGE > 85" | bc -l) )); then
        echo "警告: 内存使用率达到 ${MEM_USAGE}%"
        # 可以添加邮件通知或日志记录
        docker stats --no-stream
    fi
    sleep 60
done
```

## 部署脚本 (deploy-2c2g.sh)

```bash
#!/bin/bash

# MOVENERGY 2核2G优化部署脚本

set -e

echo "🔧 开始优化部署 MOVENERGY 能源管理系统 (2核2G配置)..."

# 检查系统资源
echo "📊 检查系统资源..."
MEM_TOTAL=$(free -m | awk 'NR==2{print $2}')
echo "内存总量: ${MEM_TOTAL}MB"

if [ $MEM_TOTAL -lt 1900 ]; then
    echo "⚠️  警告: 检测到内存小于1.9GB"
    echo "💡 建议: 确保系统配置正确"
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

# 创建swap空间（如果不存在）
if ! swapon --show | grep -q "/swapfile"; then
    echo "🔧 创建Swap空间以提高稳定性..."
    sudo fallocate -l 512M /swapfile
    sudo chmod 600 /swapfile
    sudo mkswap /swapfile
    sudo swapon /swapfile
    echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
fi

echo "🚀 开始优化部署..."
docker-compose -f docker-compose.yml up -d --build

echo "⏳ 等待服务启动..."
sleep 45

# 检查服务状态
echo "🔍 检查服务状态..."
docker-compose ps

# 检查内存使用
echo "📊 检查内存使用情况:"
free -h

echo ""
echo "✅ 部署完成！"
echo "💡 重要提示: 请密切监控内存使用情况"
echo ""
```

## 使用建议

### 适合场景
- **小型部署**: 少于50个并发用户
- **开发测试**: 非生产环境
- **个人项目**: 低访问量应用场景

### 不适合场景
- **高并发生产环境**: 访问量大的生产应用
- **企业级部署**: 需要高可用性的场景
- **数据密集型应用**: 大量数据处理需求

## 成本效益分析

| 配置 | 月成本 | 性能 | 适用场景 |
|------|--------|------|----------|
| 2核2G (99元/年) | ¥8.25/月 | 基础 | 小型项目、个人使用 |
| 2核4G | ¥20-30/月 | 良好 | 中型项目、生产环境 |
| 4核8G | ¥40-60/月 | 优秀 | 大型项目、高并发 |

## 总结

**99元2核2G配置可以运行能源管理系统**，但需要注意以下几点：

1. **内存紧张**: 系统资源使用率会很高
2. **适合小规模使用**: 低并发、个人或小团队使用
3. **需要优化**: 必须使用内存优化配置
4. **监控重要**: 需要密切监控系统资源使用

**建议**: 如果预算允许，推荐升级到2核4G配置以获得更好的性能和稳定性。

---

**注意**: 部署前请确保已备份重要数据，并在测试环境中验证配置。