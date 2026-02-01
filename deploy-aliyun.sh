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