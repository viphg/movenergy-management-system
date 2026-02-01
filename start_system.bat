@echo off
chcp 65001 >nul
title Charging Station System Launcher
color 0A

echo ========================================
echo    Charging Station Management System
echo ========================================
echo.

echo [1/4] Starting Backend Server...
start "Backend Server" cmd /k "title Backend Server && cd /d D:\OPENPROJECT && node server.js"
timeout /t 3 /nobreak >nul

echo [2/4] Starting Charger Simulator...
start "Charger Simulator" cmd /k "title Charger Simulator && cd /d D:\OPENPROJECT\charger-simulator && node simulator.js"
timeout /t 2 /nobreak >nul

echo [3/4] Checking Service Status...
echo Please wait...
timeout /t 2 /nobreak >nul

echo [4/4] Starting Frontend Application...
echo Starting frontend development server, please wait...
start "Frontend App" cmd /k "title Frontend App && cd /d D:\OPENPROJECT\frontend && npm start"

echo.
echo ========================================
echo           System Started!
echo ========================================
echo.
echo Web Address: http://localhost:3000
echo Backend API: http://localhost:5000
echo.
echo Demo Accounts:
echo    Admin: admin / 123456  
echo    User: user / 123456
echo.
echo Please wait for frontend to complete startup (1-2 minutes)
echo Browser should open automatically...
echo.
echo If browser does not open automatically, please visit:
echo http://localhost:3000
echo.
pause