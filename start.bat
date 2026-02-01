@echo off
echo ========================================
echo 启动充电桩管理系统
echo ========================================

echo.
echo 正在启动后端服务器...
start "后端服务器" cmd /k "cd /d D:\OPENPROJECT && node server.js"

echo.
echo 正在启动充电桩模拟器...
start "充电桩模拟器" cmd /k "cd /d D:\OPENPROJECT\charger-simulator && node simulator.js"

echo.
echo 正在启动前端应用...
echo 注意：首次运行需要先安装依赖
cd /d D:\OPENPROJECT\frontend

if not exist node_modules (
    echo 首次检测到前端项目，正在安装依赖...
    call npm install
    if errorlevel 1 (
        echo 安装依赖失败，请检查网络连接和Node.js安装
        pause
        exit /b 1
    )
)

echo 正在启动前端开发服务器...
start "前端应用" cmd /k "npm start"

echo.
echo ========================================
echo 所有服务启动完成！
echo.
echo 访问地址：
echo 前端应用: http://localhost:3000
echo 后端API: http://localhost:5000
echo.
echo 请等待几秒钟让服务完全启动...
echo ========================================

echo.
echo 如果前端启动失败，请手动在浏览器中访问 http://localhost:3000
echo 如果看到错误，请按任意键关闭此窗口...
pause >nul