@echo off
cd /d "%~dp0"
node tools\uat.cjs %*
set "RESULT=%ERRORLEVEL%"
echo UAT exit code: %RESULT%
pause
exit /b %RESULT%
