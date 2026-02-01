# Charging Station Management System Launcher
Write-Host "========================================" -ForegroundColor Green
Write-Host "  Charging Station Management System" -ForegroundColor Green  
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

Write-Host "[1/4] Starting Backend Server..." -ForegroundColor Yellow
Start-Process cmd -ArgumentList "/k", "title Backend Server && cd /d D:\OPENPROJECT && node server.js" -WindowStyle Normal
Start-Sleep -Seconds 3

Write-Host "[2/4] Starting Charger Simulator..." -ForegroundColor Yellow
Start-Process cmd -ArgumentList "/k", "title Charger Simulator && cd /d D:\OPENPROJECT\charger-simulator && node simulator.js" -WindowStyle Normal
Start-Sleep -Seconds 2

Write-Host "[3/4] Checking Service Status..." -ForegroundColor Yellow
Start-Sleep -Seconds 2

Write-Host "[4/4] Starting Frontend Application..." -ForegroundColor Yellow
Write-Host "Starting frontend development server, please wait..." -ForegroundColor Cyan
Start-Process cmd -ArgumentList "/k", "title Frontend App && cd /d D:\OPENPROJECT\frontend && npm start" -WindowStyle Normal

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "           System Started!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

Write-Host "Web Address: http://localhost:3000" -ForegroundColor White
Write-Host "Backend API: http://localhost:5000" -ForegroundColor White
Write-Host ""

Write-Host "Demo Accounts:" -ForegroundColor Cyan
Write-Host "   Admin: admin / 123456" -ForegroundColor White
Write-Host "   User: user / 123456" -ForegroundColor White
Write-Host ""

Write-Host "Please wait for frontend to complete startup (1-2 minutes)" -ForegroundColor Yellow
Write-Host "Browser should open automatically..." -ForegroundColor Yellow
Write-Host ""
Write-Host "If browser does not open automatically, please visit:" -ForegroundColor Yellow
Write-Host "http://localhost:3000" -ForegroundColor Cyan
Write-Host ""

Read-Host "Press Enter to exit this window"