@echo off
chcp 65001 >nul
cd /d "%~dp0"
if not exist node_modules (
  echo Installing dependencies...
  call npm.cmd install --no-audit --no-fund
)
echo Building...
call npm.cmd run build
start "" cmd /c "timeout /t 3 /nobreak >nul & start http://localhost:4173/"
call npm.cmd run preview -- --port 4173 --strictPort
