@echo off
title Galaxy Defender helper
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo  Node.js is not installed yet. It is free and only needed once.
  echo  Opening the download page now. Install the "LTS" version,
  echo  then double-click START.bat again.
  echo.
  start https://nodejs.org/en/download
  pause
  exit /b
)
if not exist node_modules (
  echo First time setup, downloading parts. This takes about a minute...
  call npm install --no-audit --no-fund
  if errorlevel 1 (
    echo Setup failed. Check your internet and try again.
    pause
    exit /b
  )
)
node helper.js
pause
