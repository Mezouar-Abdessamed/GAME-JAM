@echo off
cd /d "%~dp0"
start "Tahraoui Combat Server" cmd /k "python -m http.server 8000"
timeout /t 2 >nul
start http://localhost:8000/game/
