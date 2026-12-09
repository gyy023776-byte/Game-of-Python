@echo off
cd /d "%~dp0\.."
echo Starting Game of Python on http://localhost:3000 ...
start "" /B cmd /c "node_modules\.bin\next.cmd start -p 3000 > .next-server.log 2>&1"
timeout /t 2 /nobreak > nul
start "" "http://localhost:3000"
