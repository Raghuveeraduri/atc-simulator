@echo off
setlocal
title ATC Simulator - Speech Backend
cd /d "%~dp0"

set "PYTHON=%~dp0.venv\Scripts\python.exe"
if not exist "%PYTHON%" (
    echo ERROR: Setup not found. Run init.bat first.
    pause
    exit /b 1
)

echo Starting local Whisper + Piper backend...
"%PYTHON%" -m uvicorn speech_server:app --host 127.0.0.1 --port 8000
pause
