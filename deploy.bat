@echo off
chcp 65001 >nul

echo 🚀 开始部署 MOVENERGY 能源管理系统...
echo.

REM 检查是否安装了Docker
docker --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Docker 未安装，请先安装 Docker Desktop
    pause
    exit /b 1
)

echo ✅ 环境检查完成

echo 🔨 构建并启动服务...
docker-compose -f docker-compose.yml up -d --build

echo.
echo ⏳ 等待服务启动...
timeout /t 15 /nobreak >nul

echo.
echo 🔍 检查服务状态...
docker-compose ps

echo.
echo 🎉 部署完成！
echo.
echo 🌐 访问地址:
echo    前端应用: http://你的服务器IP
echo    后端API: http://你的服务器IP:5000
echo    数据库: MongoDB 运行在内部端口 27017
echo.
echo 🔐 登录信息:
echo    管理员: admin / 123456
echo    普通用户: user / 123456
echo    测试用户: test / 123456
echo.
echo 📝 注意事项:
echo    1. 确保服务器防火墙开放了相应端口
echo    2. 生产环境中请务必修改默认密码和密钥
echo    3. 定期备份数据库数据
echo.

pause