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

# 检查Docker Compose
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose 未安装"
    exit 1
fi

# 检查环境文件
if [ ! -f ".env" ]; then
    echo "❌ .env 文件不存在，使用默认配置"
    echo "NODE_ENV=production" > .env
    echo "MONGO_USERNAME=admin" >> .env
    echo "MONGO_PASSWORD=password" >> .env
    echo "JWT_SECRET=your_secure_jwt_secret_for_testing" >> .env
    echo "SERVER_IP=localhost" >> .env
    echo "已创建默认 .env 文件，请根据实际情况修改"
fi

echo "🚀 开始部署..."
docker-compose -f docker-compose.yml up -d --build

echo "⏳ 等待服务启动..."
sleep 30

# 检查服务状态
echo "🔍 检查服务状态..."
docker-compose ps

# 显示日志
echo "📄 最近的日志："
docker-compose logs --tail=10

# 获取服务器公网IP
PUBLIC_IP=$(curl -s http://whatismyip.akamai.com/ 2>/dev/null || echo "无法获取IP")
echo ""
echo "✅ 部署完成！"
echo ""
echo "🌐 访问地址:"
echo "   前端应用: http://$PUBLIC_IP"
echo "   后端API: http://$PUBLIC_IP:5000"
echo ""
echo "💡 资源优化提示:"
echo "   - 监控内存使用情况"
echo "   - 定期清理日志文件"
echo "   - 根据访问量调整配置"
echo ""
echo "🔐 登录信息:"
echo "   管理员: admin / 123456"
echo "   普通用户: user / 123456"
echo ""