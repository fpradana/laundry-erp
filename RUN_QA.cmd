@echo off
cd /d "%~dp0"
call npm test
if errorlevel 1 (echo QA FAILED & pause & exit /b 1)
echo QA PASSED
pause
