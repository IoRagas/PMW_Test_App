@echo off
echo ===================================================
echo   Antigravity Curl API Verification Tool
echo ===================================================
echo.
echo [1] Checking FLASK Backend (Port 5000)
echo Hitting GET /api/status...
curl -i http://localhost:5000/api/status
echo.
echo Hitting GET /api/network...
curl -i http://localhost:5000/api/network
echo.
echo Hitting POST /api/echo...
curl -i -X POST -H "Content-Type: application/json" -d "{\"test_source\":\"curl_check\",\"framework\":\"Flask\"}" http://localhost:5000/api/echo
echo.
echo ---------------------------------------------------
echo.
echo [2] Checking FASTAPI Backend (Port 8000)
echo Hitting GET /api/status...
curl -i http://localhost:8000/api/status
echo.
echo Hitting GET /api/network...
curl -i http://localhost:8000/api/network
echo.
echo Hitting POST /api/echo...
curl -i -X POST -H "Content-Type: application/json" -d "{\"test_source\":\"curl_check\",\"framework\":\"FastAPI\"}" http://localhost:8000/api/echo
echo.
echo ===================================================
echo Check complete. Press any key to exit.
pause
