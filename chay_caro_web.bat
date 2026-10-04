@echo off
chcp 65001 >nul
title Caro Rapfi AI Web Server
cd /d "%~dp0"

echo ====================================================================
echo      CARO RAPFI AI WEB SERVER - KET NOI MANG LAN / WIFI
echo ====================================================================
echo.

rem Tu dong giai phong cong 8000 neu co server cu dang chay ngam
for /f "tokens=5" %%a in ('netstat -aon 2^>nul ^| findstr :8000 ^| findstr LISTENING') do (
    taskkill /f /pid %%a >nul 2>&1
)

echo  Dang khoi dong may chu web va engine AI Rapfi...
echo  (Nhan Ctrl + C de dung may chu bat cu luc nao)
echo.

where py >nul 2>nul
if %errorlevel% equ 0 (
    py server.py
    goto end
)

if exist "%LOCALAPPDATA%\Programs\Python\Python313\python.exe" (
    "%LOCALAPPDATA%\Programs\Python\Python313\python.exe" server.py
    goto end
)

where python >nul 2>nul
if %errorlevel% equ 0 (
    python server.py
    goto end
)

echo [LOI] Khong tim thay Python tren he thong!

:end
pause