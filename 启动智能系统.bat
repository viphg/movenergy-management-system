@echo off
chcp 65001 >nul
title 智能充电与储能管理平台启动器
color 0A

echo ================================================================
echo    🤖 智能充电与储能管理平台 v2.0
echo ================================================================
echo    📋 支持设备类型：
echo       • 🤖 移动充电机器人
echo       • 🏠 家庭户用储能
echo       • 🏢 工商业储能  
echo       • 🔌 传统固定充电桩
echo ================================================================
echo.

echo [1/5] 启动后端服务器...
start "后端服务器" cmd /k "title 后端服务器 && cd /d D:\OPENPROJECT && node server.js"
timeout /t 3 /nobreak >nul

echo [2/5] 启动多设备模拟器...
start "设备模拟器" cmd /k "title 设备模拟器 && cd /d D:\OPENPROJECT\device-simulator && node simulator.js"
timeout /t 2 /nobreak >nul

echo [3/5] 检查后端服务状态...
powershell -Command "try { $response = Invoke-WebRequest -Uri 'http://localhost:5000' -UseBasicParsing -TimeoutSec 5; Write-Host '✓ 后端服务正常' } catch { Write-Host '✗ 后端服务启动中，请稍等...' }"

echo [4/5] 启动前端应用...
echo 正在启动前端开发服务器，请稍等...
start "前端应用" cmd /k "title 前端应用 && cd /d D:\OPENPROJECT\frontend && npm start"

echo.
echo ================================================================
echo              🎉 系统启动完成！
echo ================================================================
echo.
echo 🌐 访问地址: http://localhost:3000
echo 🛠️  后端API: http://localhost:5000
echo.
echo 👤 演示账户:
echo    管理员: admin / 123456  
echo    普通用户: user / 123456
echo.
echo 🚀 新功能特色:
echo    • 🤖 移动充电机器人实时调度
echo    • 📍 机器人位置实时追踪
echo    • 🏠 家庭储能系统管理
echo    • 🏢 工商业储能系统管理
echo    • 📊 多设备类型统一监控
echo    • 🚗 智能路径规划与调度
echo.
echo 💡 访问路径:
echo    • 仪表板: http://localhost:3000/dashboard
echo    • 设备管理: http://localhost:3000/devices
echo    • 调度管理: http://localhost:3000/dispatch
echo    • 管理后台: http://localhost:3000/admin
echo.
echo 请等待前端启动完成（约1-2分钟）
echo 浏览器应该会自动打开...
echo.
echo 🎯 如果浏览器未自动打开，请手动访问:
echo http://localhost:3000
echo.
pause