@echo off
rem Glass Mode for Firefox: double-click to take it out of your Firefox profile. See README.md.
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0glass-mode-windows.ps1" -Remove
echo.
pause
