@echo off
title 充电桩管理系统启动器
color 0A

echo ========================================
echo    充电桩管理系统 - 一键启动
echo ========================================
echo.

echo [1/4] 启动后端服务器...
start "后端服务器" cmd /k "title 后端服务器 && cd /d D:\OPENPROJECT && node server.js"
timeout /t 3 /nobreak >nul

echo [2/4] 启动充电桩模拟器...
start "充电桩模拟器" cmd /k "title 充电桩模拟器 && cd /d D:\OPENPROJECT\charger-simulator && node simulator.js"
timeout /t 2 /nobreak >nul

echo [3/4] 检查服务状态...
powershell -Command "try { $response = Invoke-WebRequest -Uri 'http://localhost:5000' -UseBasicParsing -TimeoutSec 5; Write-Host '✓ 后端服务正常' } catch { Write-Host '✗ 后端服务未启动' }"

echo [4/4] 启动前端应用...
echo 正在启动前端开发服务器，请稍等...
start "前端应用" cmd /k "title 前端应用 && cd /d D:\OPENPROJECT\frontend && npm start"

echo.
echo ========================================
echo           启动完成！
echo ========================================
echo.
echo 📱 访问地址: http://localhost:3000
echo 🛠️  后端API: http://localhost:5000
echo.
echo 👤 演示账户:
echo    管理员: admin / 123456  
echo    普通用户: user / 123456
echo.
echo 请等待前端启动完成（约1-2分钟）
echo 浏览器应该会自动打开...
echo.
echo 如果浏览器未自动打开，请手动访问:
echo http://localhost:3000
echo.
pause