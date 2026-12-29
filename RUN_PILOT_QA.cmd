@echo off
cd /d "%~dp0"
node tools\preflight.cjs --manifest
if errorlevel 1 (
  echo Package preflight failed. No QA run started.
  pause
  exit /b 1
)
node tools\uat.cjs --browser --handover
set "RESULT=%ERRORLEVEL%"
echo QA exit code: %RESULT%
echo Review the new handover folder before sharing. Synthetic data only.
pause
exit /b %RESULT%
