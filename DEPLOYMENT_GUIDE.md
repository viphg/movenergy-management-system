# MOVENERGY 能源管理系统 - 云端部署指南

## 概述

本文档介绍如何将 MOVENERGY 能源管理系统部署到云服务器上，使其可以从远程访问。

## 系统架构

部署包含以下组件：
- **前端应用**: React 应用，通过 Nginx 提供服务
- **后端 API**: Node.js/Express 服务器，处理业务逻辑
- **数据库**: MongoDB，存储系统数据
- **充电桩模拟器**: 模拟充电桩设备

## 部署前准备

### 服务器要求
- 操作系统：Linux (Ubuntu 18.04+/CentOS 7+) 或 Windows Server
- Docker 版本：20.10+
- Docker Compose 版本：1.28+
- 内存：至少 4GB RAM
- 存储：至少 10GB 可用空间

### 端口要求
- 80 (HTTP) - 前端应用访问
- 443 (HTTPS) - 安全访问（可选）
- 5000 (TCP) - 后端 API 访问（调试用）
- 27017 (TCP) - MongoDB 访问（内部使用）

## 部署步骤

### 1. 服务器环境准备

```bash
# Ubuntu/Debian 系统安装 Docker
sudo apt update
sudo apt install -y docker.io docker-compose-plugin
sudo systemctl start docker
sudo systemctl enable docker
sudo usermod -aG docker $USER

# CentOS/RHEL 系统安装 Docker
sudo yum install -y docker
sudo systemctl start docker
sudo systemctl enable docker
sudo usermod -aG docker $YOUR_USER
```

### 2. 获取项目代码

```bash
# 克隆项目代码
git clone https://your-repo-url/movenergy.git
cd movenergy

# 或者复制已有的项目文件
scp -r /local/path/to/project user@server:/path/to/destination
```

### 3. 配置环境变量

修改 `.env.production` 文件中的敏感信息：

```bash
# 修改 JWT 密钥
JWT_SECRET=一个安全的随机字符串

# 修改数据库认证信息
MONGO_INITDB_ROOT_USERNAME=你的用户名
MONGO_INITDB_ROOT_PASSWORD=你的安全密码

# 修改管理员账户信息
ADMIN_USERNAME=你的管理员用户名
ADMIN_PASSWORD=你的安全管理员密码
```

### 4. 部署服务

#### 使用部署脚本（推荐）

**Linux 系统：**
```bash
chmod +x deploy.sh
./deploy.sh
```

**Windows 系统：**
```cmd
双击运行 deploy.bat
```

#### 手动部署

```bash
# 启动所有服务
docker-compose -f docker-compose.yml up -d --build

# 检查服务状态
docker-compose ps
```

### 5. 验证部署

检查服务是否正常运行：

```bash
# 查看服务日志
docker-compose logs

# 检查特定服务
docker-compose logs backend
docker-compose logs frontend
docker-compose logs mongodb
```

## 访问系统

部署成功后，可通过以下地址访问：

- **前端应用**: `http://你的服务器IP`
- **后端 API**: `http://你的服务器IP:5000`
- **API 文档**: `http://你的服务器IP:5000/api-docs`（如果可用）

### 默认账户

- **管理员**: `admin` / `123456`
- **普通用户**: `user` / `123456`
- **测试用户**: `test` / `123456`

> ⚠️ **安全提醒**: 生产环境中请立即修改默认密码！

## 配置 SSL 证书（可选但推荐）

### 使用 Let's Encrypt 免费证书

```bash
# 安装 Certbot
sudo apt install certbot python3-certbot-nginx

# 获取证书
sudo certbot --nginx -d your-domain.com
```

### 更新 Nginx 配置

修改 `frontend/nginx.conf` 以支持 HTTPS：

```nginx
server {
    listen 80;
    server_name your-domain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl;
    server_name your-domain.com;

    ssl_certificate /path/to/certificate.crt;
    ssl_certificate_key /path/to/private.key;

    # 其余配置...
}
```

## 系统管理

### 查看服务状态

```bash
# 查看所有服务状态
docker-compose ps

# 查看服务日志
docker-compose logs [service-name]
```

### 停止服务

```bash
# 停止所有服务
docker-compose down

# 停止特定服务
docker-compose stop [service-name]
```

### 更新系统

```bash
# 拉取最新代码
git pull origin main

# 重建并启动服务
docker-compose down
docker-compose up -d --build
```

### 备份数据

```bash
# 备份 MongoDB 数据
docker exec movenergy-mongodb mongodump --out=/backup/dump --authenticationDatabase admin -u admin -p password

# 备份到主机
docker cp movenergy-mongodb:/backup /host/backup/location
```

## 故障排除

### 服务无法启动

1. 检查 Docker 和 Docker Compose 是否正确安装
2. 检查端口是否被其他服务占用
3. 检查防火墙设置
4. 查看服务日志获取详细错误信息

### 无法访问前端

1. 检查服务器防火墙是否开放了端口 80
2. 检查云服务商的安全组设置
3. 确认 Nginx 配置正确

### 数据库连接失败

1. 检查 MongoDB 服务是否正常运行
2. 检查数据库连接字符串是否正确
3. 检查认证信息是否匹配

## 安全建议

1. **修改默认密码**: 立即修改所有默认账户密码
2. **启用 HTTPS**: 使用 SSL 证书保护数据传输
3. **定期更新**: 保持系统和依赖包更新
4. **备份策略**: 定期备份数据库和配置文件
5. **访问控制**: 限制对管理接口的访问

## 监控和维护

### 监控服务状态

```bash
# 查看容器资源使用情况
docker stats

# 查看系统日志
docker-compose logs --tail=100 --follow
```

### 性能优化

1. 根据用户量调整容器资源配置
2. 定期清理旧的日志文件
3. 优化数据库索引
4. 使用 CDN 加速静态资源

## 卸载系统

```bash
# 停止并删除所有服务
docker-compose down -v

# 删除 Docker 镜像（可选）
docker rmi $(docker images movenergy-* -q)

# 删除卷（警告：这将删除所有数据）
docker volume rm movenergy_mongodb_data
```

## 技术支持

如遇到部署问题，请参考：

1. 检查部署日志
2. 验证环境要求
3. 联系技术支持团队
4. 查阅官方文档

---

**注意**: 本部署指南适用于生产环境。测试环境可根据需要适当调整配置。