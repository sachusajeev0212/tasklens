@echo off
echo ===================================================
echo Starting TaskLens System (Frontend + Backend)
echo ===================================================

echo [1/2] Starting JSON Server Backend on port 5000...
start "TaskLens Backend Server (Port 5000)" cmd /k "cd TaskLens-se && npm start"

timeout /t 2 /nobreak >nul

echo [2/2] Starting React Frontend on port 5174...
start "TaskLens Frontend (Port 5174)" cmd /k "cd TaskLens-fe && npm run dev"

echo.
echo Both servers are launching!
echo Backend:  http://localhost:5000
echo Frontend: http://localhost:5174
echo.
pause
