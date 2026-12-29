@echo off
cd /d "%~dp0"
where node >nul 2>&1 || (echo Node.js 22.13 or newer required. & pause & exit /b 1)
node -e "require('node:sqlite')" || (echo Node.js SQLite unavailable. & pause & exit /b 1)
node server\server.cjs
pause
