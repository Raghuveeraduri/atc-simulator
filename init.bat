@echo off
setlocal
title ATC Simulator - First Time Setup

cd /d "%~dp0"
set "ROOT=%~dp0"
set "VENV=%ROOT%.venv"
set "PYTHON=%VENV%\Scripts\python.exe"

echo ==========================================
echo   ATC SIMULATOR - FIRST TIME SETUP
echo ==========================================
echo.
echo This setup downloads model weights locally.
echo Model weights are NOT stored in GitHub.
echo.

where py >nul 2>nul
if %errorlevel%==0 (
    if not exist "%PYTHON%" (
        echo Creating Python 3.11 virtual environment...
        py -3.11 -m venv "%VENV%"
        if errorlevel 1 goto :python_error
    )
) else (
    if not exist "%PYTHON%" (
        echo Python launcher not found. Trying python...
        python -m venv "%VENV%"
        if errorlevel 1 goto :python_error
    )
)

if not exist "%PYTHON%" goto :python_error

echo.
echo Updating pip...
"%PYTHON%" -m pip install --upgrade pip
if errorlevel 1 goto :install_error

echo.
echo Installing PyTorch with CUDA 12.8 support...
"%PYTHON%" -m pip install torch==2.11.0 --index-url https://download.pytorch.org/whl/cu128
if errorlevel 1 goto :install_error

echo.
echo Installing backend dependencies...
"%PYTHON%" -m pip install -r requirements.txt
if errorlevel 1 goto :install_error

echo.
echo Downloading ATC Whisper model into models\atc-whisper...
if not exist "models\atc-whisper" mkdir "models\atc-whisper"
"%PYTHON%" -c "from huggingface_hub import snapshot_download; snapshot_download(repo_id='jacktol/whisper-large-v3-finetuned-for-ATC', local_dir='models/atc-whisper')"
if errorlevel 1 goto :download_error

echo.
echo Downloading Piper voice model...
"%PYTHON%" -m piper.download_voices en_US-lessac-medium
if errorlevel 1 goto :download_error

echo.
echo Installing frontend dependencies...
call npm install
if errorlevel 1 goto :install_error

echo.
echo ==========================================
echo   SETUP COMPLETE
echo ==========================================
echo.
echo Start the backend with:
echo   start-backend.bat
echo.
echo Start the frontend with:
echo   start-frontend.bat
echo.
pause
exit /b 0

:python_error
echo.
echo ERROR: Python 3.11 is required. Install Python 3.11 and try again.
pause
exit /b 1

:install_error
echo.
echo ERROR: A dependency installation failed.
pause
exit /b 1

:download_error
echo.
echo ERROR: A model download failed. Check your internet connection and retry init.bat.
pause
exit /b 1
