@echo off
setlocal
cd /d "%~dp0"
if not exist "dist\index.html" (
  echo Extraia a pasta completa antes de iniciar o Rodolfi.
  pause
  exit /b 1
)
where node.exe >nul 2>&1
if errorlevel 1 (
  start "" "%~dp0dist\index.html"
  exit /b 0
)
node.exe server.mjs --open
if errorlevel 1 pause
