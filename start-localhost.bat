@echo off
cd /d "%~dp0"
echo Starting ESG Finance Ghana local server...
echo.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0start-localhost.ps1"
echo.
echo Server stopped or failed to start.
echo Copy any error message above if localhost still refuses to connect.
pause
