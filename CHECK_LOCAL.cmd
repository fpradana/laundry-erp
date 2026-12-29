@echo off
cd /d "%~dp0"
where node >nul 2>&1 || (echo Node.js 22.13 or newer required. & exit /b 1)
node tools\preflight.cjs %*
exit /b %ERRORLEVEL%
