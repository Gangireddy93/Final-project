@echo off
title PG Management Pro — Complete System Launcher
color 0b

echo ===================================================
echo     PG MANAGEMENT PRO — SYSTEM LAUNCHER (v2.0)
echo ===================================================
echo.

REM 1. Check if mongod is running
netstat -ano | findstr :27017 >nul
if %errorlevel% neq 0 (
    echo [*] Starting local MongoDB instance on port 27017...
    start "MongoDB Engine" "C:\Program Files\MongoDB\Server\9.0\bin\mongod.exe" --dbpath "d:\PG\third method\data\db" --port 27017
    timeout /t 3 >nul
) else (
    echo [OK] MongoDB is already running on port 27017.
)

REM 2. Start Node.js Express Backend & Frontend Server
echo [*] Starting Production Server on http://localhost:5000...
start "PG Management Pro Server" cmd /k "cd /d d:\PG\third method && node backend/server.js"

timeout /t 2 >nul

REM 3. Open in Browser
echo [OK] Opening Web App in default browser: http://localhost:5000
start http://localhost:5000

echo.
echo ===================================================
echo   System running live at: http://localhost:5000
echo   Pre-seeded Logins:
echo   - PG Owner:   9876543210  / password123
echo   - Manager:    9876543220  / manager123
echo   - Cook/Mess:  9876543221  / cook123
echo   - Resident:   9876543010  / resident123
echo ===================================================
pause

