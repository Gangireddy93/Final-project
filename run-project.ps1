# PG Management Pro - One-Click PowerShell Launcher
Write-Host "===================================================" -ForegroundColor Cyan
Write-Host "    PG MANAGEMENT PRO — SYSTEM LAUNCHER (v2.0)" -ForegroundColor Cyan
Write-Host "===================================================" -ForegroundColor Cyan
Write-Host ""

# 1. Check MongoDB Port 27017
$mongoRunning = (Get-NetTCPConnection -LocalPort 27017 -ErrorAction SilentlyContinue)
if (-not $mongoRunning) {
    Write-Host "[*] Starting MongoDB on port 27017..." -ForegroundColor Yellow
    Start-Process -FilePath "C:\Program Files\MongoDB\Server\9.0\bin\mongod.exe" -ArgumentList '--dbpath "d:\PG\third method\data\db" --port 27017' -WindowStyle Hidden
    Start-Sleep -Seconds 3
} else {
    Write-Host "[OK] MongoDB is active on port 27017." -ForegroundColor Green
}

# 2. Start Node Server
Write-Host "[*] Starting PG Management Server on http://localhost:5000..." -ForegroundColor Yellow
Start-Process -FilePath "cmd.exe" -ArgumentList '/k cd /d "d:\PG\third method" && node backend/server.js'

Start-Sleep -Seconds 2

# 3. Open Browser
Write-Host "[OK] Opening http://localhost:5000 in your browser..." -ForegroundColor Green
Start-Process "http://localhost:5000"

Write-Host ""
Write-Host "System Live at http://localhost:5000" -ForegroundColor Green
Write-Host "Credentials: Owner (9876543210 / password123)" -ForegroundColor Cyan

