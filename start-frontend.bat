@echo off
setlocal
title ATC Simulator - Frontend
cd /d "%~dp0"

if not exist "node_modules" (
    echo Frontend dependencies missing. Run init.bat first.
    pause
    exit /b 1
)

echo Starting ATC Simulator frontend...
call npm run dev
pause
